// Controllers/UtilisateurController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using EMIT_API.Utils;
using System;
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

                // Mettre à jour les champs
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

        // ─── GET: api/Utilisateur/chef-scolarite ─────────────────────────
        // 🔓 ENDPOINT PUBLIC - Pas besoin d'authentification
        [HttpGet("chef-scolarite")]
        [AllowAnonymous] // ← Permet l'accès sans authentification
        public IActionResult GetChefScolarite()
        {
            try
            {
                // Récupérer tous les utilisateurs
                var utilisateurs = _utilisateurRepo.GetAll();

                // Trouver le premier utilisateur avec le rôle 'scolarite'
                var chef = utilisateurs?.FirstOrDefault(u => u.Role?.ToLower() == "scolarite");

                if (chef != null)
                {
                    // Retourner uniquement les informations nécessaires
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

                // Si aucun chef de scolarité n'est trouvé, retourner les valeurs par défaut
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
        [Authorize]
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
    }
}