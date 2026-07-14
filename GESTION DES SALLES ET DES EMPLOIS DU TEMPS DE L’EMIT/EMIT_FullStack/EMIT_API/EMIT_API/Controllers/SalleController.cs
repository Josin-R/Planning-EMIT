// Controllers/SalleController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using System;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "scolarite")]
    public class SalleController : ControllerBase
    {
        private readonly SalleRepository _salleRepo;

        public SalleController(IConfiguration configuration)
        {
            _salleRepo = new SalleRepository(configuration);
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            try
            {
                var salles = _salleRepo.GetAll();
                return Ok(ApiResponse<List<Salle>>.Ok(salles));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("disponibles")]
        public IActionResult GetDisponibles()
        {
            try
            {
                var salles = _salleRepo.GetAvailable();
                return Ok(ApiResponse<List<Salle>>.Ok(salles));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            try
            {
                var salle = _salleRepo.GetById(id);
                if (salle == null)
                    return Ok(ApiResponse<object>.Error("Salle non trouvée"));
                return Ok(ApiResponse<Salle>.Ok(salle));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("{id}/disponibilite-complete")]
        public IActionResult GetDisponibiliteComplete(int id, [FromQuery] DateTime date)
        {
            try
            {
                var salle = _salleRepo.GetById(id);
                if (salle == null)
                    return Ok(ApiResponse<object>.Error("Salle non trouvée"));

                var disponibilite = _salleRepo.GetDisponibiliteComplete(id, date);
                return Ok(ApiResponse<object>.Ok(disponibilite));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpPost]
        public IActionResult Create([FromBody] SalleCreateDto salleDto)
        {
            try
            {
                if (salleDto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                if (string.IsNullOrWhiteSpace(salleDto.Nom))
                    return Ok(ApiResponse<object>.Error("Le nom de la salle est requis"));

                if (_salleRepo.NomExists(salleDto.Nom))
                    return Ok(ApiResponse<object>.Error("Une salle avec ce nom existe déjà"));

                var salle = new Salle
                {
                    Nom = salleDto.Nom.Trim(),
                    Statut = "disponible"
                };

                int id = _salleRepo.Add(salle);
                if (id > 0)
                {
                    var created = _salleRepo.GetById(id);
                    return Ok(ApiResponse<Salle>.Ok(created, "Salle créée avec succès"));
                }
                return Ok(ApiResponse<object>.Error("Erreur lors de la création"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] SalleUpdateDto salleDto)
        {
            try
            {
                if (salleDto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                var existing = _salleRepo.GetById(id);
                if (existing == null)
                    return Ok(ApiResponse<object>.Error("Salle non trouvée"));

                if (string.IsNullOrWhiteSpace(salleDto.Nom))
                    return Ok(ApiResponse<object>.Error("Le nom de la salle est requis"));

                if (_salleRepo.NomExists(salleDto.Nom, id))
                    return Ok(ApiResponse<object>.Error("Une autre salle avec ce nom existe déjà"));

                var salle = new Salle
                {
                    Id = id,
                    Nom = salleDto.Nom.Trim(),
                    Statut = existing.Statut
                };

                int result = _salleRepo.Update(salle);
                if (result > 0)
                {
                    var updated = _salleRepo.GetById(id);
                    return Ok(ApiResponse<Salle>.Ok(updated, "Salle modifiée avec succès"));
                }
                return Ok(ApiResponse<object>.Error("Erreur lors de la modification"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            try
            {
                var existing = _salleRepo.GetById(id);
                if (existing == null)
                    return Ok(ApiResponse<object>.Error("Salle non trouvée"));

                int result = _salleRepo.Delete(id);
                if (result > 0)
                    return Ok(ApiResponse<object>.Ok(null, "Salle supprimée avec succès"));
                return Ok(ApiResponse<object>.Error("Erreur lors de la suppression"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("statistics")]
        public IActionResult GetStatistics()
        {
            try
            {
                var stats = _salleRepo.GetStatistics();
                return Ok(ApiResponse<object>.Ok(stats));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("statut-a-moment")]
        public IActionResult GetStatutAMoment([FromQuery] DateTime date, [FromQuery] string heure)
        {
            try
            {
                if (!TimeSpan.TryParse(heure, out var heureTs))
                    return Ok(ApiResponse<object>.Error("Format d'heure invalide (attendu HH:mm)"));

                var salles = _salleRepo.GetAllAvecStatutAMoment(date, heureTs);
                return Ok(ApiResponse<List<Salle>>.Ok(salles));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }
    }
}