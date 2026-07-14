// Controllers/IndisponibilitesController.cs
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
    public class IndisponibilitesController : ControllerBase
    {
        private readonly IndisponibiliteRepository _indispoRepo;
        private readonly EnseignantRepository _enseignantRepo;
        private readonly NotificationRepository _notificationRepo;

        public IndisponibilitesController(IConfiguration configuration)
        {
            _indispoRepo = new IndisponibiliteRepository(configuration);
            _enseignantRepo = new EnseignantRepository(configuration);
            _notificationRepo = new NotificationRepository(configuration);
        }

        // GET: api/Indisponibilites - Récupérer toutes les indisponibilités de l'enseignant connecté
        [HttpGet]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult GetMyIndisponibilites()
        {
            try
            {
                var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
                var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

                // Récupérer l'enseignant par email
                var enseignant = _enseignantRepo.GetByEmail(userEmail ?? string.Empty);
                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }

                // Récupérer les indisponibilités de l'enseignant (prochaines 6 mois)
                var startDate = DateTime.Now.AddMonths(-1);
                var endDate = DateTime.Now.AddMonths(6);

                var indispos = _indispoRepo.GetByEnseignant(enseignant.Id, startDate, endDate);
                return Ok(new { success = true, data = indispos });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Indisponibilites/enseignant/{enseignantId}
        [HttpGet("enseignant/{enseignantId}")]
        [Authorize(Roles = "scolarite,enseignant")]
        public IActionResult GetByEnseignant(int enseignantId, [FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                var start = startDate ?? DateTime.Now.AddMonths(-1);
                var end = endDate ?? DateTime.Now.AddMonths(3);

                var indispos = _indispoRepo.GetByEnseignant(enseignantId, start, end);
                return Ok(new { success = true, data = indispos });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Indisponibilites/{id}
        [HttpGet("{id}")]
        [Authorize(Roles = "scolarite,enseignant")]
        public IActionResult GetById(int id)
        {
            try
            {
                var indispo = _indispoRepo.GetById(id);
                if (indispo == null)
                {
                    return Ok(new { success = false, message = "Indisponibilité non trouvée" });
                }
                return Ok(new { success = true, data = indispo });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // POST: api/Indisponibilites
        [HttpPost]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult Create([FromBody] IndisponibiliteCreateDto indispoDto)
        {
            try
            {
                if (indispoDto == null)
                {
                    return Ok(new { success = false, message = "Données invalides" });
                }

                // Vérifier que l'enseignant ne peut créer que ses propres indisponibilités
                var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
                var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

                if (userRole == "enseignant")
                {
                    var enseignantConnecte = _enseignantRepo.GetByEmail(userEmail ?? string.Empty);
                    if (enseignantConnecte == null || enseignantConnecte.Id != indispoDto.EnseignantId)
                    {
                        return Forbid();
                    }
                }

                // Vérifier si l'enseignant existe
                var enseignant = _enseignantRepo.GetById(indispoDto.EnseignantId);
                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }

                var indispo = new Indisponibilite
                {
                    EnseignantId = indispoDto.EnseignantId,
                    Jour = indispoDto.Jour,
                    HeureDebut = indispoDto.HeureDebut,
                    HeureFin = indispoDto.HeureFin,
                    Raison = indispoDto.Raison ?? string.Empty,
                    CreatedAt = DateTime.Now,
                    UpdatedAt = DateTime.Now
                };

                int id = _indispoRepo.Add(indispo);

                if (id > 0)
                {
                    // ENVOYER UNE NOTIFICATION À LA SCOLAIRITÉ
                    string nomEnseignant = $"{enseignant.Titre} {enseignant.NomAppel}";
                    string dateStr = indispo.Jour.ToString("dd/MM/yyyy");
                    string heureStr = $"{indispo.HeureDebut:hh\\:mm} - {indispo.HeureFin:hh\\:mm}";

                    var notification = new Notification
                    {
                        Titre = "⚠️ Nouvelle indisponibilité enseignante",
                        Message = $"L'enseignant {nomEnseignant} a déclaré une indisponibilité le {dateStr} de {heureStr}. Raison: {indispo.Raison ?? "Non spécifiée"}",
                        Type = "warning",
                        Cible = "scolarite",
                        ReferenceId = id,
                        EstLue = false,
                        DateCreation = DateTime.Now
                    };

                    _notificationRepo.Add(notification);

                    return Ok(new { success = true, message = "Indisponibilité ajoutée avec succès", id = id });
                }

                return Ok(new { success = false, message = "Erreur lors de l'ajout" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // POST: api/Indisponibilites/period
        [HttpPost("period")]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult CreateForPeriod([FromBody] IndisponibilitePeriodDto periodDto)
        {
            try
            {
                if (periodDto == null)
                {
                    return Ok(new { success = false, message = "Données invalides" });
                }

                var enseignant = _enseignantRepo.GetById(periodDto.EnseignantId);
                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }

                int count = _indispoRepo.AddForPeriod(
                    periodDto.EnseignantId,
                    periodDto.StartDate,
                    periodDto.EndDate,
                    periodDto.HeureDebut,
                    periodDto.HeureFin,
                    periodDto.Raison ?? string.Empty
                );

                if (count > 0)
                {
                    // ENVOYER UNE NOTIFICATION À LA SCOLAIRITÉ
                    string nomEnseignant = $"{enseignant.Titre} {enseignant.NomAppel}";
                    string periodeStr = $"{periodDto.StartDate:dd/MM/yyyy} au {periodDto.EndDate:dd/MM/yyyy}";
                    string heureStr = $"{periodDto.HeureDebut:hh\\:mm} - {periodDto.HeureFin:hh\\:mm}";

                    var notification = new Notification
                    {
                        Titre = "⚠️ Nouvelle indisponibilité périodique",
                        Message = $"L'enseignant {nomEnseignant} a déclaré une indisponibilité du {periodeStr} de {heureStr}. Raison: {periodDto.Raison ?? "Non spécifiée"}",
                        Type = "warning",
                        Cible = "scolarite",
                        ReferenceId = null,
                        EstLue = false,
                        DateCreation = DateTime.Now
                    };

                    _notificationRepo.Add(notification);

                    return Ok(new { success = true, message = $"{count} indisponibilité(s) ajoutée(s) avec succès" });
                }

                return Ok(new { success = false, message = "Erreur lors de l'ajout" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // POST: api/Indisponibilites/month
        [HttpPost("month")]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult CreateForMonth([FromBody] IndisponibiliteMonthDto monthDto)
        {
            try
            {
                if (monthDto == null)
                {
                    return Ok(new { success = false, message = "Données invalides" });
                }

                var enseignant = _enseignantRepo.GetById(monthDto.EnseignantId);
                if (enseignant == null)
                {
                    return Ok(new { success = false, message = "Enseignant non trouvé" });
                }

                int count = _indispoRepo.AddForMonth(
                    monthDto.EnseignantId,
                    monthDto.Mois,
                    monthDto.Annee,
                    monthDto.HeureDebut,
                    monthDto.HeureFin,
                    monthDto.Raison ?? string.Empty,
                    monthDto.ExclureWeekend
                );

                if (count > 0)
                {
                    // ENVOYER UNE NOTIFICATION À LA SCOLAIRITÉ
                    string nomEnseignant = $"{enseignant.Titre} {enseignant.NomAppel}";
                    string moisAnnee = new DateTime(monthDto.Annee, monthDto.Mois, 1).ToString("MMMM yyyy");
                    string heureStr = $"{monthDto.HeureDebut:hh\\:mm} - {monthDto.HeureFin:hh\\:mm}";
                    string weekendInfo = monthDto.ExclureWeekend ? "(hors week-end)" : "";

                    var notification = new Notification
                    {
                        Titre = "⚠️ Indisponibilité mensuelle",
                        Message = $"L'enseignant {nomEnseignant} a déclaré une indisponibilité pour le mois de {moisAnnee} {weekendInfo} de {heureStr}. Raison: {monthDto.Raison ?? "Non spécifiée"}",
                        Type = "warning",
                        Cible = "scolarite",
                        ReferenceId = null,
                        EstLue = false,
                        DateCreation = DateTime.Now
                    };

                    _notificationRepo.Add(notification);

                    return Ok(new { success = true, message = $"{count} indisponibilité(s) ajoutée(s) avec succès" });
                }

                return Ok(new { success = false, message = "Erreur lors de l'ajout" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // PUT: api/Indisponibilites/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult Update(int id, [FromBody] IndisponibiliteUpdateDto indispoDto)
        {
            try
            {
                var existing = _indispoRepo.GetById(id);
                if (existing == null)
                {
                    return Ok(new { success = false, message = "Indisponibilité non trouvée" });
                }

                existing.Jour = indispoDto.Jour;
                existing.HeureDebut = indispoDto.HeureDebut;
                existing.HeureFin = indispoDto.HeureFin;
                existing.Raison = indispoDto.Raison ?? string.Empty;
                existing.UpdatedAt = DateTime.Now;

                int result = _indispoRepo.Update(existing);

                if (result > 0)
                {
                    return Ok(new { success = true, message = "Indisponibilité modifiée avec succès" });
                }

                return Ok(new { success = false, message = "Erreur lors de la modification" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // DELETE: api/Indisponibilites/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult Delete(int id)
        {
            try
            {
                var existing = _indispoRepo.GetById(id);
                if (existing == null)
                {
                    return Ok(new { success = false, message = "Indisponibilité non trouvée" });
                }

                int result = _indispoRepo.Delete(id);

                if (result > 0)
                {
                    return Ok(new { success = true, message = "Indisponibilité supprimée avec succès" });
                }

                return Ok(new { success = false, message = "Erreur lors de la suppression" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // DELETE: api/Indisponibilites/enseignant/{enseignantId}/period
        [HttpDelete("enseignant/{enseignantId}/period")]
        [Authorize(Roles = "enseignant,scolarite")]
        public IActionResult DeleteForPeriod(int enseignantId, [FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            try
            {
                var count = _indispoRepo.DeleteForPeriod(enseignantId, startDate, endDate);

                if (count > 0)
                {
                    return Ok(new { success = true, message = $"{count} indisponibilité(s) supprimée(s) avec succès" });
                }

                return Ok(new { success = false, message = "Aucune indisponibilité trouvée pour cette période" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Indisponibilites/check-conflict
        [HttpGet("check-conflict")]
        [Authorize(Roles = "scolarite,enseignant")]
        public IActionResult CheckConflict([FromQuery] int enseignantId, [FromQuery] DateTime jour, [FromQuery] TimeSpan heureDebut, [FromQuery] TimeSpan heureFin)
        {
            try
            {
                var hasConflict = _indispoRepo.CheckConflict(enseignantId, jour, heureDebut, heureFin);
                return Ok(new { success = true, hasConflict = hasConflict });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }

    // DTOs
    public class IndisponibiliteCreateDto
    {
        public int EnseignantId { get; set; }
        public DateTime Jour { get; set; }
        public TimeSpan HeureDebut { get; set; }
        public TimeSpan HeureFin { get; set; }
        public string? Raison { get; set; }
    }

    public class IndisponibilitePeriodDto
    {
        public int EnseignantId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public TimeSpan HeureDebut { get; set; }
        public TimeSpan HeureFin { get; set; }
        public string? Raison { get; set; }
    }

    public class IndisponibiliteMonthDto
    {
        public int EnseignantId { get; set; }
        public int Mois { get; set; }
        public int Annee { get; set; }
        public TimeSpan HeureDebut { get; set; }
        public TimeSpan HeureFin { get; set; }
        public string? Raison { get; set; }
        public bool ExclureWeekend { get; set; } = true;
    }

    public class IndisponibiliteUpdateDto
    {
        public DateTime Jour { get; set; }
        public TimeSpan HeureDebut { get; set; }
        public TimeSpan HeureFin { get; set; }
        public string? Raison { get; set; }
    }
}