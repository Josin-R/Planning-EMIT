using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using EMIT_API.Services;
using EMIT_API.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System;
using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UtilisateurRepository _utilisateurRepo;
        private readonly EnseignantRepository _enseignantRepo;
        private readonly IConfiguration _configuration;
        private readonly EmailService _emailService;

        public AuthController(IConfiguration configuration)
        {
            _configuration = configuration;
            _utilisateurRepo = new UtilisateurRepository(configuration);
            _enseignantRepo = new EnseignantRepository(configuration);
            _emailService = new EmailService(configuration);
        }

        // ======================== LOGIN ========================

        /// <summary>
        /// Authentification d'un utilisateur
        /// </summary>
        [HttpPost("login")]
        [AllowAnonymous]
        public IActionResult Login([FromBody] LoginDto loginDto)
        {
            try
            {
                if (loginDto == null || string.IsNullOrEmpty(loginDto.Email) || string.IsNullOrEmpty(loginDto.Password))
                {
                    return Ok(new { success = false, message = "Email et mot de passe requis" });
                }

                var user = _utilisateurRepo.GetByEmail(loginDto.Email);
                if (user == null)
                {
                    return Ok(new { success = false, message = "Email ou mot de passe incorrect" });
                }

                // Vérification du mot de passe
                bool passwordValid = false;

                // Vérifier si c'est un hash SHA256
                if (user.MotDePasse != null && user.MotDePasse.Length > 20 && user.MotDePasse.Contains('='))
                {
                    passwordValid = PasswordHelper.VerifyPassword(loginDto.Password, user.MotDePasse);
                }

                // Si la comparaison avec hash échoue, essayer la comparaison directe (mot de passe en clair)
                if (!passwordValid)
                {
                    passwordValid = (user.MotDePasse == loginDto.Password);
                }

                // Si c'est un mot de passe en clair, le hacher immédiatement
                if (user.MotDePasse == loginDto.Password)
                {
                    string hashedPassword = PasswordHelper.HashPassword(loginDto.Password);
                    _utilisateurRepo.UpdatePassword(user.Id, hashedPassword);
                    Console.WriteLine($"Mot de passe hashé pour {user.Email}");
                }

                if (!passwordValid)
                {
                    return Ok(new { success = false, message = "Email ou mot de passe incorrect" });
                }

                // Vérifier le rôle
                if (!string.IsNullOrEmpty(loginDto.Role) && user.Role != loginDto.Role)
                {
                    return Ok(new { success = false, message = "Rôle incorrect" });
                }

                // Vérifier le statut
                if (user.Statut != "actif")
                {
                    return Ok(new { success = false, message = "Compte désactivé. Veuillez contacter l'administrateur." });
                }

                // Générer le token JWT
                var token = GenerateJwtToken(user);

                // Récupérer l'enseignantId si l'utilisateur est un enseignant
                int? enseignantId = null;
                if (user.Role == "enseignant")
                {
                    var enseignant = _enseignantRepo.GetByEmail(user.Email ?? string.Empty);
                    if (enseignant != null)
                    {
                        enseignantId = enseignant.Id;
                    }
                }

                return Ok(new
                {
                    success = true,
                    data = new
                    {
                        token = token,
                        id = user.Id,
                        email = user.Email ?? string.Empty,
                        username = user.Email ?? string.Empty,
                        role = user.Role ?? string.Empty,
                        enseignantId = enseignantId
                    }
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur login: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ======================== REGISTER (Direct) ========================

        /// <summary>
        /// Inscription directe d'un utilisateur (admin seulement)
        /// </summary>
        [HttpPost("register")]
        [Authorize(Roles = "admin")]
        public IActionResult Register([FromBody] RegisterDto registerDto)
        {
            try
            {
                if (registerDto == null)
                {
                    return Ok(new { success = false, message = "Données invalides" });
                }

                if (string.IsNullOrEmpty(registerDto.Email))
                {
                    return Ok(new { success = false, message = "Email requis" });
                }

                if (string.IsNullOrEmpty(registerDto.Password))
                {
                    return Ok(new { success = false, message = "Mot de passe requis" });
                }

                if (registerDto.Password.Length < 6)
                {
                    return Ok(new { success = false, message = "Le mot de passe doit contenir au moins 6 caractères" });
                }

                if (_utilisateurRepo.EmailExists(registerDto.Email))
                {
                    return Ok(new { success = false, message = "Cet email est déjà utilisé" });
                }

                // Hacher le mot de passe
                string hashedPassword = PasswordHelper.HashPassword(registerDto.Password);

                var user = new Utilisateur
                {
                    Email = registerDto.Email,
                    MotDePasse = hashedPassword,
                    Role = registerDto.Role ?? "enseignant",
                    Statut = "actif",
                    ReferenceId = registerDto.ReferenceId,
                    CreatedAt = DateTime.Now,
                    UpdatedAt = DateTime.Now
                };

                int id = _utilisateurRepo.Add(user);
                if (id > 0)
                {
                    return Ok(new { success = true, message = "Inscription réussie" });
                }

                return Ok(new { success = false, message = "Erreur lors de l'inscription" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ======================== REGISTER DEMANDE (Enseignant) ========================

        /// <summary>
        /// Inscription d'un enseignant - crée une demande en attente de validation par la scolarité
        /// </summary>
        [HttpPost("register-demande")]
        [AllowAnonymous]
        public async Task<IActionResult> RegisterDemande([FromBody] EnseignantRegisterDto dto)
        {
            try
            {
                if (dto == null)
                    return Ok(new { success = false, message = "Données invalides" });

                if (string.IsNullOrEmpty(dto.Email))
                    return Ok(new { success = false, message = "Email requis" });

                if (string.IsNullOrEmpty(dto.Nom) || string.IsNullOrEmpty(dto.Prenom))
                    return Ok(new { success = false, message = "Nom et prénom requis" });

                if (string.IsNullOrEmpty(dto.MotDePasse) || dto.MotDePasse.Length < 6)
                    return Ok(new { success = false, message = "Le mot de passe doit contenir au moins 6 caractères" });

                if (!IsValidEmail(dto.Email))
                    return Ok(new { success = false, message = "Format d'email invalide" });

                // Vérifier si l'utilisateur existe déjà dans la table Utilisateurs
                if (_utilisateurRepo.EmailExists(dto.Email))
                    return Ok(new { success = false, message = "Un utilisateur avec cet email existe déjà" });

                // Vérifier si une demande est déjà en cours pour cet email
                var demandeRepo = new DemandeCompteRepository(_configuration);
                if (demandeRepo.HasPendingDemande(dto.Email))
                {
                    return Ok(new { success = false, message = "Une demande d'inscription pour cet email est déjà en attente de traitement" });
                }

                // Trouver ou créer l'enseignant correspondant
                var enseignant = _enseignantRepo.GetByEmail(dto.Email);
                int enseignantId = 0;

                if (enseignant == null)
                {
                    var newEnseignant = new Enseignant
                    {
                        Titre = dto.Titre ?? "Mr",
                        Nom = dto.Nom.Trim(),
                        Prenom = dto.Prenom.Trim(),
                        NomAppel = dto.NomAppel?.Trim() ?? dto.Prenom.Trim(),
                        Email = dto.Email.Trim().ToLower(),
                        Telephone = dto.Telephone?.Trim() ?? ""
                    };
                    enseignantId = _enseignantRepo.Add(newEnseignant);
                    if (enseignantId <= 0)
                    {
                        return Ok(new { success = false, message = "Erreur lors de la création de la fiche enseignant" });
                    }
                }
                else
                {
                    enseignantId = enseignant.Id;

                    var userExist = _utilisateurRepo.GetByEmail(dto.Email);
                    if (userExist != null)
                    {
                        return Ok(new { success = false, message = "Cet enseignant possède déjà un compte actif" });
                    }
                }

                // Hacher le mot de passe pour la demande
                string hashedPassword = PasswordHelper.HashPassword(dto.MotDePasse);

                var demande = new DemandeCompte
                {
                    EnseignantId = enseignantId,
                    Email = dto.Email.Trim().ToLower(),
                    MotDePasseHash = hashedPassword,
                    Statut = "en_attente",
                    DateDemande = DateTime.Now
                };

                int demandeId = demandeRepo.Add(demande);
                if (demandeId > 0)
                {
                    // ─── ENVOI EMAIL À L'ENSEIGNANT ──────────────────────────────────
                    var appUrl = _configuration["AppUrl"] ?? "http://localhost:3000";
                    string userName = $"{dto.Prenom.Trim()} {dto.Nom.Trim()}";

                    await _emailService.SendRegistrationPendingEmailAsync(
                        dto.Email.Trim().ToLower(),
                        userName,
                        appUrl
                    );

                    Console.WriteLine($"✅ Demande d'inscription créée avec ID: {demandeId} pour {dto.Email}");

                    return Ok(new
                    {
                        success = true,
                        message = "Demande d'inscription envoyée avec succès. Vous recevrez un email de confirmation une fois votre compte validé par la scolarité.",
                        data = new { demandeId, enseignantId }
                    });
                }

                return Ok(new { success = false, message = "Erreur lors de l'envoi de la demande" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur register-demande: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ======================== DEMANDES EN ATTENTE ========================

        /// <summary>
        /// Récupère toutes les demandes en attente (Scolarité)
        /// </summary>
        [HttpGet("demandes-en-attente")]
        [Authorize(Roles = "scolarite,admin")]
        public IActionResult GetDemandesEnAttente()
        {
            try
            {
                var demandeRepo = new DemandeCompteRepository(_configuration);
                var demandes = demandeRepo.GetDemandesEnAttente();

                return Ok(new
                {
                    success = true,
                    data = demandes,
                    count = demandes.Count,
                    message = "Demandes en attente récupérées"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur demandes-en-attente: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        /// <summary>
        /// Récupère les demandes traitées (Scolarité)
        /// </summary>
        [HttpGet("demandes-traitees")]
        [Authorize(Roles = "scolarite,admin")]
        public IActionResult GetDemandesTraitees()
        {
            try
            {
                var demandeRepo = new DemandeCompteRepository(_configuration);
                var demandes = demandeRepo.GetDemandesTraitees();

                return Ok(new
                {
                    success = true,
                    data = demandes,
                    count = demandes.Count,
                    message = "Demandes traitées récupérées"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur demandes-traitees: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ======================== TRAITER DEMANDE ========================

        /// <summary>
        /// Traite une demande (accepter ou refuser) - Scolarité
        /// </summary>
        [HttpPost("traiter-demande")]
        [Authorize(Roles = "scolarite,admin")]
        public async Task<IActionResult> TraiterDemande([FromBody] TraiterDemandeDto dto)
        {
            try
            {
                if (dto == null)
                    return Ok(new { success = false, message = "Données invalides" });

                if (dto.Action != "accepter" && dto.Action != "refuser")
                    return Ok(new { success = false, message = "Action non reconnue (accepter/refuser)" });

                var demandeRepo = new DemandeCompteRepository(_configuration);
                var demande = demandeRepo.GetById(dto.DemandeId);

                if (demande == null)
                    return Ok(new { success = false, message = "Demande non trouvée" });

                if (demande.Statut != "en_attente")
                    return Ok(new { success = false, message = "Cette demande a déjà été traitée" });

                // Récupérer l'utilisateur connecté
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                int? traitePar = !string.IsNullOrEmpty(userIdClaim) ? int.Parse(userIdClaim) : null;

                // Récupérer l'enseignant pour l'email
                var enseignant = _enseignantRepo.GetById(demande.EnseignantId);
                string userName = enseignant != null ? $"{enseignant.Prenom} {enseignant.Nom}" : "utilisateur";
                var appUrl = _configuration["AppUrl"] ?? "http://localhost:3000";

                if (dto.Action == "accepter")
                {
                    // Vérifier si l'utilisateur existe déjà
                    if (_utilisateurRepo.EmailExists(demande.Email))
                    {
                        return Ok(new { success = false, message = "Un utilisateur avec cet email existe déjà" });
                    }

                    // Créer l'utilisateur
                    var newUser = new Utilisateur
                    {
                        Email = demande.Email,
                        MotDePasse = demande.MotDePasseHash,
                        Role = "enseignant",
                        Statut = "actif",
                        ReferenceId = demande.EnseignantId,
                        CreatedAt = DateTime.Now,
                        UpdatedAt = DateTime.Now
                    };

                    int userId = _utilisateurRepo.Add(newUser);
                    if (userId <= 0)
                    {
                        return Ok(new { success = false, message = "Erreur lors de la création du compte utilisateur" });
                    }

                    // Mettre à jour le statut de la demande
                    demandeRepo.UpdateStatut(dto.DemandeId, "accepté", dto.Commentaire, traitePar);

                    // ─── ENVOI EMAIL D'ACCEPTATION ──────────────────────────────────
                    await _emailService.SendRegistrationApprovedEmailAsync(
                        demande.Email,
                        userName,
                        appUrl
                    );

                    Console.WriteLine($"✅ Demande {dto.DemandeId} acceptée pour {demande.Email}");

                    return Ok(new
                    {
                        success = true,
                        message = "Demande acceptée et compte utilisateur créé avec succès. Un email de confirmation a été envoyé à l'enseignant.",
                        data = new { userId, enseignantId = demande.EnseignantId }
                    });
                }
                else // refuser
                {
                    if (string.IsNullOrEmpty(dto.Commentaire))
                    {
                        return Ok(new { success = false, message = "Un commentaire est requis pour justifier un refus" });
                    }

                    // Mettre à jour le statut de la demande
                    demandeRepo.UpdateStatut(dto.DemandeId, "refusé", dto.Commentaire, traitePar);

                    // ─── ENVOI EMAIL DE REFUS ──────────────────────────────────────
                    await _emailService.SendRegistrationRejectedEmailAsync(
                        demande.Email,
                        userName,
                        dto.Commentaire,
                        appUrl
                    );

                    Console.WriteLine($"❌ Demande {dto.DemandeId} refusée pour {demande.Email}");

                    return Ok(new
                    {
                        success = true,
                        message = "Demande d'inscription refusée. Un email a été envoyé à l'enseignant pour l'informer."
                    });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur traiter-demande: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ======================== GET CURRENT USER ========================

        /// <summary>
        /// Récupère les informations de l'utilisateur connecté
        /// </summary>
        [HttpGet("me")]
        [Authorize]
        public IActionResult GetCurrentUser()
        {
            try
            {
                var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

                if (string.IsNullOrEmpty(userEmail))
                {
                    return Ok(new { success = false, message = "Utilisateur non trouvé" });
                }

                var user = _utilisateurRepo.GetByEmail(userEmail);
                if (user == null)
                {
                    return Ok(new { success = false, message = "Utilisateur non trouvé" });
                }

                int? enseignantId = null;
                if (user.Role == "enseignant")
                {
                    var enseignant = _enseignantRepo.GetByEmail(user.Email ?? string.Empty);
                    if (enseignant != null)
                    {
                        enseignantId = enseignant.Id;
                    }
                }

                return Ok(new
                {
                    success = true,
                    data = new
                    {
                        id = user.Id,
                        email = user.Email ?? string.Empty,
                        role = user.Role ?? string.Empty,
                        enseignantId = enseignantId
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ======================== MOT DE PASSE OUBLIÉ ========================

        /// <summary>
        /// Demande de réinitialisation du mot de passe
        /// </summary>
        [HttpPost("forgot-password")]
        [AllowAnonymous]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto model)
        {
            try
            {
                if (model == null || string.IsNullOrEmpty(model.Email))
                {
                    return Ok(new { success = false, message = "Email requis" });
                }

                if (!IsValidEmail(model.Email))
                {
                    return Ok(new { success = false, message = "Format d'email invalide" });
                }

                // Vérifier si l'email existe
                var user = _utilisateurRepo.GetByEmail(model.Email);
                if (user == null)
                {
                    // Pour des raisons de sécurité, on ne révèle pas si l'email existe ou non
                    return Ok(new
                    {
                        success = true,
                        message = "Si votre email existe dans notre système, un code de réinitialisation vous a été envoyé."
                    });
                }

                // Vérifier le statut du compte
                if (user.Statut != "actif")
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Votre compte n'est pas actif. Veuillez contacter l'administrateur."
                    });
                }

                // Initialiser le repository ResetPassword
                var resetPasswordRepo = new ResetPasswordRepository(_configuration);

                // Vérifier le nombre de demandes récentes (limite à 3 demandes par 5 minutes)
                var recentRequests = resetPasswordRepo.GetRecentRequestsCount(
                    model.Email,
                    DateTime.Now.AddMinutes(-5)
                );

                if (recentRequests >= 3)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Trop de demandes de réinitialisation. Veuillez attendre quelques minutes."
                    });
                }

                // Générer un token unique et un code de vérification
                string token = GenerateSecureToken();
                string codeVerification = GenerateVerificationCode(6);

                // Définir la date d'expiration (15 minutes)
                DateTime expiryDate = DateTime.Now.AddMinutes(15);

                // Marquer les anciennes demandes comme utilisées
                resetPasswordRepo.MarkAsUsedByEmail(model.Email);

                // Sauvegarder la demande de réinitialisation
                int resetId = resetPasswordRepo.Add(
                    model.Email,
                    token,
                    codeVerification,
                    expiryDate
                );

                if (resetId <= 0)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Erreur lors de la création de la demande de réinitialisation."
                    });
                }

                // Mettre à jour le token reset dans Utilisateurs
                _utilisateurRepo.UpdateTokenReset(user.Id, token, expiryDate);

                // 📧 ENVOYER L'EMAIL AVEC LE CODE
                string userName = user.Email?.Split('@')[0] ?? "utilisateur";
                bool emailSent = await _emailService.SendResetCodeAsync(
                    model.Email,
                    codeVerification,
                    userName
                );

                if (emailSent)
                {
                    Console.WriteLine($"✅ Email de réinitialisation envoyé avec succès à {model.Email}");
                    return Ok(new
                    {
                        success = true,
                        message = "Un code de réinitialisation a été envoyé à votre adresse email."
                    });
                }
                else
                {
                    // En cas d'échec d'envoi, on retourne le code en développement
                    Console.WriteLine($"⚠️ Échec d'envoi d'email à {model.Email}. Code: {codeVerification}");
                    return Ok(new
                    {
                        success = true,
                        message = "Un code de réinitialisation a été envoyé à votre adresse email.",
                        // ⚠️ RETIRER EN PRODUCTION - Uniquement pour le débogage
                        code = codeVerification,
                        devMode = true
                    });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur forgot-password: {ex.Message}");
                Console.WriteLine($"   StackTrace: {ex.StackTrace}");
                return StatusCode(500, new
                {
                    success = false,
                    message = "Erreur lors du traitement de la demande."
                });
            }
        }

        /// <summary>
        /// Vérifie le code de réinitialisation
        /// </summary>
        [HttpPost("verify-reset-code")]
        [AllowAnonymous]
        public IActionResult VerifyResetCode([FromBody] VerifyResetCodeDto model)
        {
            try
            {
                if (model == null || string.IsNullOrEmpty(model.Email) || string.IsNullOrEmpty(model.Code))
                {
                    return Ok(new { success = false, message = "Email et code requis" });
                }

                var resetPasswordRepo = new ResetPasswordRepository(_configuration);
                var resetRequest = resetPasswordRepo.GetValidRequestByCode(model.Email, model.Code);

                if (resetRequest == null)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Code invalide ou expiré. Veuillez faire une nouvelle demande."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Code vérifié avec succès.",
                    token = resetRequest.Token
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur verify-reset-code: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = "Erreur lors de la vérification du code."
                });
            }
        }

        /// <summary>
        /// Réinitialise le mot de passe
        /// </summary>
        [HttpPost("reset-password")]
        [AllowAnonymous]
        public IActionResult ResetPassword([FromBody] ResetPasswordDto model)
        {
            try
            {
                if (model == null || string.IsNullOrEmpty(model.Email) || string.IsNullOrEmpty(model.Code) || string.IsNullOrEmpty(model.NewPassword))
                {
                    return Ok(new { success = false, message = "Tous les champs sont requis" });
                }

                if (model.NewPassword.Length < 6)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Le mot de passe doit contenir au moins 6 caractères"
                    });
                }

                if (model.NewPassword != model.ConfirmPassword)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Les mots de passe ne correspondent pas"
                    });
                }

                var resetPasswordRepo = new ResetPasswordRepository(_configuration);
                var resetRequest = resetPasswordRepo.GetValidRequestByCode(model.Email, model.Code);

                if (resetRequest == null)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Demande de réinitialisation invalide ou expirée."
                    });
                }

                // Marquer comme utilisé
                resetPasswordRepo.MarkAsUsed(resetRequest.Id);

                // Mettre à jour le mot de passe de l'utilisateur
                var user = _utilisateurRepo.GetByEmail(model.Email);
                if (user == null)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Utilisateur non trouvé."
                    });
                }

                string hashedPassword = PasswordHelper.HashPassword(model.NewPassword);
                int rowsAffected = _utilisateurRepo.UpdatePassword(user.Id, hashedPassword);

                if (rowsAffected <= 0)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Erreur lors de la mise à jour du mot de passe."
                    });
                }

                // Effacer le token reset
                _utilisateurRepo.ClearTokenReset(user.Id);

                return Ok(new
                {
                    success = true,
                    message = "Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter."
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur reset-password: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = "Erreur lors de la réinitialisation du mot de passe."
                });
            }
        }

        // ======================== TEST EMAIL ========================

        /// <summary>
        /// Test d'envoi d'email (développement seulement)
        /// </summary>
        [HttpPost("test-email")]
        [AllowAnonymous]
        public async Task<IActionResult> TestEmail([FromBody] TestEmailDto dto)
        {
            try
            {
                if (string.IsNullOrEmpty(dto.Email))
                {
                    return Ok(new { success = false, message = "Email requis" });
                }

                // Tester l'envoi d'email
                bool sent = await _emailService.SendResetCodeAsync(dto.Email, "123456", "Test");

                if (sent)
                {
                    return Ok(new
                    {
                        success = true,
                        message = $"✅ Email envoyé avec succès à {dto.Email}"
                    });
                }
                else
                {
                    return Ok(new
                    {
                        success = false,
                        message = "❌ Échec de l'envoi. Vérifiez votre configuration email dans appsettings.json"
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        // ======================== MÉTHODES PRIVÉES ========================

        /// <summary>
        /// Génère un token JWT pour l'utilisateur
        /// </summary>
        private string GenerateJwtToken(Utilisateur user)
        {
            var jwtKey = _configuration["Jwt:Key"] ?? "votre_clé_secrète_ici_au_moins_32_caractères_longue";
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email ?? string.Empty),
                new Claim(ClaimTypes.Role, user.Role ?? string.Empty),
                new Claim("UserId", user.Id.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"] ?? "EMIT_API",
                audience: _configuration["Jwt:Audience"] ?? "EMIT_Frontend",
                claims: claims,
                expires: DateTime.Now.AddHours(8),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        /// <summary>
        /// Génère un token sécurisé pour la réinitialisation
        /// </summary>
        private string GenerateSecureToken()
        {
            byte[] randomBytes = new byte[32];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(randomBytes);
                return Convert.ToBase64String(randomBytes)
                    .Replace('+', '-')
                    .Replace('/', '_')
                    .TrimEnd('=');
            }
        }

        /// <summary>
        /// Génère un code de vérification numérique
        /// </summary>
        private string GenerateVerificationCode(int length)
        {
            Random random = new Random();
            string code = "";
            for (int i = 0; i < length; i++)
            {
                code += random.Next(0, 10).ToString();
            }
            return code;
        }

        /// <summary>
        /// Valide le format d'un email
        /// </summary>
        private bool IsValidEmail(string email)
        {
            try
            {
                if (string.IsNullOrEmpty(email)) return false;
                var addr = new System.Net.Mail.MailAddress(email);
                return addr.Address == email;
            }
            catch
            {
                return false;
            }
        }
    }

    // ======================== DTOs ========================

    /// <summary>
    /// DTO pour la connexion
    /// </summary>
    public class LoginDto
    {
        public string? Email { get; set; }
        public string? Password { get; set; }
        public string? Role { get; set; }
    }

    /// <summary>
    /// DTO pour l'inscription directe
    /// </summary>
    public class RegisterDto
    {
        public string? Email { get; set; }
        public string? Password { get; set; }
        public string? Role { get; set; }
        public int? ReferenceId { get; set; }
    }

    /// <summary>
    /// DTO pour l'inscription avec demande (enseignant)
    /// </summary>
    public class EnseignantRegisterDto
    {
        public string? Titre { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? NomAppel { get; set; }
        public string? Email { get; set; }
        public string? Telephone { get; set; }
        public string? MotDePasse { get; set; }
    }

    /// <summary>
    /// DTO pour le traitement d'une demande
    /// </summary>
    public class TraiterDemandeDto
    {
        public int DemandeId { get; set; }
        public string? Action { get; set; } // "accepter" ou "refuser"
        public string? Commentaire { get; set; }
    }

    /// <summary>
    /// DTO pour la demande de réinitialisation
    /// </summary>
    public class ForgotPasswordDto
    {
        [Required(ErrorMessage = "L'email est requis")]
        [EmailAddress(ErrorMessage = "Format d'email invalide")]
        public string Email { get; set; } = string.Empty;
    }

    /// <summary>
    /// DTO pour la vérification du code
    /// </summary>
    public class VerifyResetCodeDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Code { get; set; } = string.Empty;
    }

    /// <summary>
    /// DTO pour la réinitialisation du mot de passe
    /// </summary>
    public class ResetPasswordDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Code { get; set; } = string.Empty;

        [Required]
        [MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères")]
        public string NewPassword { get; set; } = string.Empty;

        [Compare("NewPassword", ErrorMessage = "Les mots de passe ne correspondent pas")]
        public string ConfirmPassword { get; set; } = string.Empty;
    }

    /// <summary>
    /// DTO pour le test d'email
    /// </summary>
    public class TestEmailDto
    {
        public string Email { get; set; } = string.Empty;
    }
}