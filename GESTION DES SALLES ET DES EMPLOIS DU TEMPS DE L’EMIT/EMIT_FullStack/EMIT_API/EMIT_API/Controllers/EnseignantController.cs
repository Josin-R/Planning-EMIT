// Controllers/EnseignantController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.Database;
using EMIT_API.Models.Repositories;
using System;
using System.Collections.Generic;
using System.Security.Claims;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class EnseignantController : ControllerBase
    {
        private readonly EnseignantRepository _enseignantRepo;
        private readonly IConfiguration _configuration;

        public EnseignantController(IConfiguration configuration)
        {
            _configuration = configuration;
            _enseignantRepo = new EnseignantRepository(configuration);
        }

        // GET: api/Enseignant
        [HttpGet]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetAll()
        {
            try
            {
                var enseignants = _enseignantRepo.GetAll();
                return Ok(new { success = true, data = enseignants });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Enseignant/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = "scolarite,enseignant")]
        public IActionResult GetById(int id)
        {
            try
            {
                var enseignant = _enseignantRepo.GetById(id);
                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }
                return Ok(new { success = true, data = enseignant });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Enseignant/current
        [HttpGet("current")]
        [Authorize(Roles = "enseignant")]
        public IActionResult GetCurrentEnseignant()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

                Console.WriteLine($"=== GetCurrentEnseignant ===");
                Console.WriteLine($"UserId from token: {userIdClaim}");
                Console.WriteLine($"UserEmail from token: {userEmail}");

                Enseignant? enseignant = null;

                // Méthode 1: Chercher par email
                if (!string.IsNullOrEmpty(userEmail))
                {
                    enseignant = _enseignantRepo.GetByEmail(userEmail);
                    if (enseignant != null)
                    {
                        Console.WriteLine($"✅ Enseignant trouvé par email: ID={enseignant.Id}, Email={enseignant.Email}");
                    }
                    else
                    {
                        Console.WriteLine($"❌ Aucun enseignant trouvé avec l'email: {userEmail}");
                    }
                }

                // Méthode 2: Chercher par UserId via la table Utilisateurs
                if (enseignant == null && !string.IsNullOrEmpty(userIdClaim) && int.TryParse(userIdClaim, out int userId))
                {
                    Console.WriteLine($"Recherche par UserId: {userId}");
                    var utilisateurRepo = new UtilisateurRepository(_configuration);
                    var utilisateur = utilisateurRepo.GetById(userId);

                    if (utilisateur != null)
                    {
                        Console.WriteLine($"Utilisateur trouvé: ID={utilisateur.Id}, Email={utilisateur.Email}, Role={utilisateur.Role}");

                        if (!string.IsNullOrEmpty(utilisateur.Email))
                        {
                            enseignant = _enseignantRepo.GetByEmail(utilisateur.Email);
                            if (enseignant != null)
                            {
                                Console.WriteLine($"✅ Enseignant trouvé par UserId via email: ID={enseignant.Id}");
                            }
                        }
                    }
                    else
                    {
                        Console.WriteLine($"❌ Aucun utilisateur trouvé avec ID: {userId}");
                    }
                }

                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Aucun enseignant trouvé pour cet utilisateur. Veuillez contacter l'administrateur." });
                }

                return Ok(new
                {
                    success = true,
                    data = new
                    {
                        id = enseignant.Id,
                        nom = enseignant.Nom,
                        prenom = enseignant.Prenom,
                        nomAppel = enseignant.NomAppel,
                        email = enseignant.Email,
                        titre = enseignant.Titre,
                        telephone = enseignant.Telephone
                    }
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetCurrentEnseignant: {ex.Message}");
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Enseignant/email/{email}
        [HttpGet("email/{email}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetByEmail(string email)
        {
            try
            {
                var enseignant = _enseignantRepo.GetByEmail(email);
                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }
                return Ok(new { success = true, data = enseignant });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // POST: api/Enseignant
        [HttpPost]
        [Authorize(Roles = "scolarite")]
        public IActionResult Create([FromBody] EnseignantCreateDto enseignantDto)
        {
            try
            {
                if (enseignantDto == null)
                {
                    return Ok(new { success = false, message = "Données invalides" });
                }

                if (string.IsNullOrEmpty(enseignantDto.Nom))
                {
                    return Ok(new { success = false, message = "Le nom est requis" });
                }

                if (string.IsNullOrEmpty(enseignantDto.Prenom))
                {
                    return Ok(new { success = false, message = "Le prénom est requis" });
                }

                // Vérifier si l'email existe déjà
                if (!string.IsNullOrEmpty(enseignantDto.Email) && _enseignantRepo.EmailExists(enseignantDto.Email))
                {
                    return Ok(new { success = false, message = "Cet email est déjà utilisé" });
                }

                var enseignant = new Enseignant
                {
                    Titre = enseignantDto.Titre ?? string.Empty,
                    Nom = enseignantDto.Nom,
                    Prenom = enseignantDto.Prenom,
                    NomAppel = enseignantDto.NomAppel ?? string.Empty,
                    Email = enseignantDto.Email ?? string.Empty,
                    Telephone = enseignantDto.Telephone ?? string.Empty,
                    CreatedAt = DateTime.Now,
                    UpdatedAt = DateTime.Now
                };

                int id = _enseignantRepo.Add(enseignant);
                if (id > 0)
                {
                    var created = _enseignantRepo.GetById(id);
                    return Ok(new { success = true, data = created, message = "Enseignant créé avec succès" });
                }
                return Ok(new { success = false, message = "Erreur lors de la création" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // PUT: api/Enseignant/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Update(int id, [FromBody] EnseignantUpdateDto enseignantDto)
        {
            try
            {
                if (enseignantDto == null)
                {
                    return Ok(new { success = false, message = "Données invalides" });
                }

                var existing = _enseignantRepo.GetById(id);
                if (existing == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }

                // Vérifier si l'email existe déjà (pour un autre enseignant)
                if (!string.IsNullOrEmpty(enseignantDto.Email) && _enseignantRepo.EmailExists(enseignantDto.Email, id))
                {
                    return Ok(new { success = false, message = "Cet email est déjà utilisé par un autre enseignant" });
                }

                existing.Titre = enseignantDto.Titre ?? existing.Titre;
                existing.Nom = enseignantDto.Nom ?? existing.Nom;
                existing.Prenom = enseignantDto.Prenom ?? existing.Prenom;
                existing.NomAppel = enseignantDto.NomAppel ?? existing.NomAppel;
                existing.Email = enseignantDto.Email ?? existing.Email;
                existing.Telephone = enseignantDto.Telephone ?? existing.Telephone;
                existing.UpdatedAt = DateTime.Now;

                int result = _enseignantRepo.Update(existing);
                if (result > 0)
                {
                    var updated = _enseignantRepo.GetById(id);
                    return Ok(new { success = true, data = updated, message = "Enseignant modifié avec succès" });
                }
                return Ok(new { success = false, message = "Erreur lors de la modification" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // DELETE: api/Enseignant/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Delete(int id)
        {
            try
            {
                var existing = _enseignantRepo.GetById(id);
                if (existing == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }

                int result = _enseignantRepo.Delete(id);
                if (result > 0)
                {
                    return Ok(new { success = true, message = "Enseignant supprimé avec succès" });
                }
                return Ok(new { success = false, message = "Erreur lors de la suppression" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Enseignant/statistics
        [HttpGet("statistics")]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetStatistics()
        {
            try
            {
                var stats = _enseignantRepo.GetStatistics();
                return Ok(new { success = true, data = stats });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Enseignant/search
        [HttpGet("search")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Search([FromQuery] string term)
        {
            try
            {
                if (string.IsNullOrEmpty(term))
                {
                    return Ok(new { success = true, data = new List<Enseignant>() });
                }

                var tous = _enseignantRepo.GetAll();
                var results = tous.FindAll(e =>
                    e.Nom?.ToLower().Contains(term.ToLower()) == true ||
                    e.Prenom?.ToLower().Contains(term.ToLower()) == true ||
                    e.Email?.ToLower().Contains(term.ToLower()) == true ||
                    e.NomAppel?.ToLower().Contains(term.ToLower()) == true
                );

                return Ok(new { success = true, data = results });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }

    // DTOs
    public class EnseignantCreateDto
    {
        public string? Titre { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? NomAppel { get; set; }
        public string? Email { get; set; }
        public string? Telephone { get; set; }
    }

    public class EnseignantUpdateDto
    {
        public string? Titre { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? NomAppel { get; set; }
        public string? Email { get; set; }
        public string? Telephone { get; set; }
    }
}