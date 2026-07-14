using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using EMIT_API.Utils;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UtilisateurController : ControllerBase
    {
        private readonly UtilisateurRepository _utilisateurRepo;

        public UtilisateurController(UtilisateurRepository utilisateurRepo)
        {
            _utilisateurRepo = utilisateurRepo;
        }

        // ─── GET: api/Utilisateur/profil ──────────────────────────────────
        [HttpGet("profil")]
        [Authorize]
        public IActionResult GetProfil()
        {
            try
            {
                var userIdClaim = User.FindFirst("id")?.Value;
                var emailClaim = User.FindFirst(ClaimTypes.Email)?.Value;

                Utilisateur? utilisateur = null;

                if (!string.IsNullOrEmpty(userIdClaim))
                {
                    var userId = int.Parse(userIdClaim);
                    utilisateur = _utilisateurRepo.GetById(userId);
                }
                else if (!string.IsNullOrEmpty(emailClaim))
                {
                    utilisateur = _utilisateurRepo.GetByEmail(emailClaim);
                }

                if (utilisateur == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });

                return Ok(new { success = true, data = utilisateur });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetProfil: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── PUT: api/Utilisateur/profil ──────────────────────────────────
        [HttpPut("profil")]
        [Authorize]
        public IActionResult UpdateProfil([FromBody] UpdateProfilDto dto)
        {
            try
            {
                var userIdClaim = User.FindFirst("id")?.Value;
                var emailClaim = User.FindFirst(ClaimTypes.Email)?.Value;

                int userId;
                Utilisateur? utilisateur = null;

                if (!string.IsNullOrEmpty(userIdClaim))
                {
                    userId = int.Parse(userIdClaim);
                    utilisateur = _utilisateurRepo.GetById(userId);
                }
                else if (!string.IsNullOrEmpty(emailClaim))
                {
                    utilisateur = _utilisateurRepo.GetByEmail(emailClaim);
                    if (utilisateur == null)
                        return Unauthorized(new { success = false, message = "Utilisateur non trouvé" });
                    userId = utilisateur.Id;
                }
                else
                {
                    return Unauthorized(new { success = false, message = "Utilisateur non authentifié" });
                }

                if (utilisateur == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });

                if (!string.IsNullOrEmpty(dto.Email) && dto.Email != utilisateur.Email)
                {
                    if (_utilisateurRepo.EmailExists(dto.Email, userId))
                        return BadRequest(new { success = false, message = "Cet email est déjà utilisé" });

                    utilisateur.Email = dto.Email;
                }

                if (dto.Nom != null)
                    utilisateur.Nom = dto.Nom;

                if (dto.Prenom != null)
                    utilisateur.Prenom = dto.Prenom;

                if (dto.Adresse != null)
                    utilisateur.Adresse = dto.Adresse;

                if (dto.Telephone != null)
                    utilisateur.Telephone = dto.Telephone;

                var result = _utilisateurRepo.Update(utilisateur);
                if (result > 0)
                {
                    var updated = _utilisateurRepo.GetById(userId);
                    return Ok(new
                    {
                        success = true,
                        data = updated,
                        message = "Profil mis à jour avec succès"
                    });
                }

                return BadRequest(new { success = false, message = "Erreur lors de la mise à jour" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur UpdateProfil: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── PUT: api/Utilisateur/change-password ────────────────────────
        [HttpPut("change-password")]
        [Authorize]
        public IActionResult ChangePassword([FromBody] ChangePasswordDto dto)
        {
            try
            {
                var userIdClaim = User.FindFirst("id")?.Value;
                if (string.IsNullOrEmpty(userIdClaim))
                    return Unauthorized(new { success = false, message = "Utilisateur non authentifié" });

                var userId = int.Parse(userIdClaim);
                var utilisateur = _utilisateurRepo.GetById(userId);

                if (utilisateur == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });

                if (string.IsNullOrEmpty(dto.CurrentPassword))
                    return BadRequest(new { success = false, message = "Le mot de passe actuel est requis" });

                if (string.IsNullOrEmpty(dto.NewPassword))
                    return BadRequest(new { success = false, message = "Le nouveau mot de passe est requis" });

                if (dto.NewPassword.Length < 6)
                    return BadRequest(new { success = false, message = "Le mot de passe doit contenir au moins 6 caractères" });

                var currentHash = PasswordHelper.HashPassword(dto.CurrentPassword);
                if (utilisateur.MotDePasse != currentHash)
                    return BadRequest(new { success = false, message = "Mot de passe actuel incorrect" });

                string hashedPassword = PasswordHelper.HashPassword(dto.NewPassword);
                int result = _utilisateurRepo.UpdatePassword(userId, hashedPassword);

                if (result > 0)
                    return Ok(new { success = true, message = "Mot de passe changé avec succès" });

                return BadRequest(new { success = false, message = "Erreur lors du changement de mot de passe" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur ChangePassword: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── PUT: api/Utilisateur/{id} ────────────────────────────────────
        [HttpPut("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Update(int id, [FromBody] UpdateUtilisateurDto dto)
        {
            try
            {
                if (dto == null)
                    return BadRequest(new { success = false, message = "Données invalides" });

                var existing = _utilisateurRepo.GetById(id);
                if (existing == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });

                // Vérifier si l'email existe déjà (si modifié)
                if (!string.IsNullOrEmpty(dto.Email) && dto.Email != existing.Email)
                {
                    if (_utilisateurRepo.EmailExists(dto.Email, id))
                        return BadRequest(new { success = false, message = "Cet email est déjà utilisé" });
                    existing.Email = dto.Email;
                }

                // Mettre à jour les champs
                if (!string.IsNullOrEmpty(dto.Role))
                    existing.Role = dto.Role;

                if (dto.ReferenceId.HasValue)
                    existing.ReferenceId = dto.ReferenceId;

                if (!string.IsNullOrEmpty(dto.Statut))
                    existing.Statut = dto.Statut;

                if (dto.Nom != null)
                    existing.Nom = dto.Nom;

                if (dto.Prenom != null)
                    existing.Prenom = dto.Prenom;

                if (dto.Adresse != null)
                    existing.Adresse = dto.Adresse;

                if (dto.Telephone != null)
                    existing.Telephone = dto.Telephone;

                var result = _utilisateurRepo.Update(existing);
                if (result > 0)
                {
                    var updated = _utilisateurRepo.GetById(id);
                    return Ok(new
                    {
                        success = true,
                        data = updated,
                        message = "Utilisateur modifié avec succès"
                    });
                }

                return BadRequest(new { success = false, message = "Erreur lors de la mise à jour" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur Update: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── PUT: api/Utilisateur/{id}/password ───────────────────────────
        [HttpPut("{id}/password")]
        [Authorize(Roles = "scolarite")]
        public IActionResult ChangePasswordAdmin(int id, [FromBody] ChangePasswordAdminDto dto)
        {
            try
            {
                if (string.IsNullOrEmpty(dto.MotDePasse) || dto.MotDePasse.Length < 6)
                    return BadRequest(new { success = false, message = "Le mot de passe doit contenir au moins 6 caractères" });

                var utilisateur = _utilisateurRepo.GetById(id);
                if (utilisateur == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });

                string hashedPassword = PasswordHelper.HashPassword(dto.MotDePasse);
                int result = _utilisateurRepo.UpdatePassword(id, hashedPassword);

                if (result > 0)
                    return Ok(new { success = true, message = "Mot de passe modifié avec succès" });

                return BadRequest(new { success = false, message = "Erreur lors du changement de mot de passe" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur ChangePasswordAdmin: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── GET: api/Utilisateur ──────────────────────────────────────────
        [HttpGet]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetAll()
        {
            try
            {
                var utilisateurs = _utilisateurRepo.GetAll();
                return Ok(new { success = true, data = utilisateurs });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── GET: api/Utilisateur/statistics ──────────────────────────────
        [HttpGet("statistics")]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetStatistics()
        {
            try
            {
                var utilisateurs = _utilisateurRepo.GetAll();
                var stats = new
                {
                    Total = utilisateurs.Count,
                    ScolariteCount = utilisateurs.Count(u => u.Role == "scolarite"),
                    EnseignantCount = utilisateurs.Count(u => u.Role == "enseignant"),
                    ActifCount = utilisateurs.Count(u => u.Statut == "actif"),
                    EnAttenteCount = utilisateurs.Count(u => u.Statut == "en_attente")
                };
                return Ok(new { success = true, data = stats });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── GET: api/Utilisateur/chef-scolarite ─────────────────────────
        [HttpGet("chef-scolarite")]
        [AllowAnonymous]
        public IActionResult GetChefScolarite()
        {
            try
            {
                var utilisateurs = _utilisateurRepo.GetAll();
                var chef = utilisateurs?.FirstOrDefault(u => u.Role?.ToLower() == "scolarite");

                if (chef != null)
                {
                    return Ok(new
                    {
                        success = true,
                        data = new
                        {
                            chef.Id,
                            chef.Nom,
                            chef.Prenom,
                            chef.Email,
                            chef.Role,
                            chef.Statut
                        }
                    });
                }

                return Ok(new
                {
                    success = true,
                    data = new
                    {
                        Id = 0,
                        Nom = "RAKOTOARISOA",
                        Prenom = "Rindra Helisoa Bakoliniaina",
                        Email = "scolarite@emit.mg",
                        Role = "scolarite",
                        Statut = "actif"
                    },
                    message = "Aucun chef de scolarité trouvé, valeurs par défaut utilisées"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetChefScolarite: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = ex.Message,
                    data = new
                    {
                        Nom = "RAKOTOARISOA",
                        Prenom = "Rindra Helisoa Bakoliniaina"
                    }
                });
            }
        }

        // ─── GET: api/Utilisateur/{id} ─────────────────────────────────────
        [HttpGet("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetById(int id)
        {
            try
            {
                var utilisateur = _utilisateurRepo.GetById(id);
                if (utilisateur == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });
                return Ok(new { success = true, data = utilisateur });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── DELETE: api/Utilisateur/{id} ─────────────────────────────────
        [HttpDelete("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Delete(int id)
        {
            try
            {
                var existing = _utilisateurRepo.GetById(id);
                if (existing == null)
                    return NotFound(new { success = false, message = "Utilisateur non trouvé" });

                int result = _utilisateurRepo.Delete(id);
                if (result > 0)
                    return Ok(new { success = true, message = "Utilisateur supprimé avec succès" });
                return BadRequest(new { success = false, message = "Erreur lors de la suppression" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── POST: api/Utilisateur ─────────────────────────────────────────
        [HttpPost]
        [Authorize(Roles = "scolarite")]
        public IActionResult Create([FromBody] CreateUtilisateurDto dto)
        {
            try
            {
                if (dto == null)
                    return BadRequest(new { success = false, message = "Données invalides" });

                if (string.IsNullOrEmpty(dto.Email))
                    return BadRequest(new { success = false, message = "L'email est requis" });

                if (string.IsNullOrEmpty(dto.MotDePasse))
                    return BadRequest(new { success = false, message = "Le mot de passe est requis" });

                if (dto.MotDePasse.Length < 6)
                    return BadRequest(new { success = false, message = "Le mot de passe doit contenir au moins 6 caractères" });

                if (_utilisateurRepo.EmailExists(dto.Email))
                    return BadRequest(new { success = false, message = "Cet email est déjà utilisé" });

                var utilisateur = new Utilisateur
                {
                    Email = dto.Email,
                    MotDePasse = PasswordHelper.HashPassword(dto.MotDePasse),
                    Role = dto.Role ?? "enseignant",
                    ReferenceId = dto.ReferenceId,
                    Statut = "actif",
                    Nom = dto.Nom,
                    Prenom = dto.Prenom,
                    Adresse = dto.Adresse,
                    Telephone = dto.Telephone
                };

                int id = _utilisateurRepo.Add(utilisateur);
                if (id > 0)
                {
                    var created = _utilisateurRepo.GetById(id);
                    return Ok(new
                    {
                        success = true,
                        data = created,
                        message = "Utilisateur créé avec succès"
                    });
                }

                return BadRequest(new { success = false, message = "Erreur lors de la création" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur Create: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }
}