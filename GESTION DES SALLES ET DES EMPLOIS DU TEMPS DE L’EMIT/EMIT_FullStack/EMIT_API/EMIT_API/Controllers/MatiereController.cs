using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "scolarite")]
    public class MatiereController : ControllerBase
    {
        private readonly MatiereRepository _matiereRepo;

        public MatiereController(IConfiguration configuration)
        {
            _matiereRepo = new MatiereRepository(configuration);
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            try
            {
                var matieres = _matiereRepo.GetAll();
                return Ok(ApiResponse<List<Matiere>>.Ok(matieres));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("with-enseignants")]
        public IActionResult GetMatieresWithEnseignants()
        {
            try
            {
                var matieres = _matiereRepo.GetMatieresWithEnseignants();
                return Ok(ApiResponse<List<MatiereWithEnseignantsDto>>.Ok(matieres));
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
                var matiere = _matiereRepo.GetById(id);
                if (matiere == null)
                    return Ok(ApiResponse<object>.Error("Matière non trouvée"));
                return Ok(ApiResponse<Matiere>.Ok(matiere));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpGet("{id}/enseignants")]
        public IActionResult GetEnseignantsByMatiere(int id)
        {
            try
            {
                var matiere = _matiereRepo.GetById(id);
                if (matiere == null)
                    return Ok(ApiResponse<object>.Error("Matière non trouvée"));

                var enseignants = _matiereRepo.GetEnseignantsByMatiere(id);
                return Ok(ApiResponse<List<MatiereEnseignantWithDetails>>.Ok(enseignants));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpPost]
        public IActionResult Create([FromBody] MatiereCreateDto matiereDto)
        {
            try
            {
                if (matiereDto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                if (string.IsNullOrWhiteSpace(matiereDto.Nom))
                    return Ok(ApiResponse<object>.Error("Le nom de la matière est requis"));

                if (_matiereRepo.NomExists(matiereDto.Nom))
                    return Ok(ApiResponse<object>.Error("Une matière avec ce nom existe déjà"));

                var matiere = new Matiere
                {
                    Nom = matiereDto.Nom.Trim()
                };

                int id = _matiereRepo.Add(matiere);
                if (id > 0)
                {
                    var created = _matiereRepo.GetById(id);
                    return Ok(ApiResponse<Matiere>.Ok(created, "Matière créée avec succès"));
                }
                return Ok(ApiResponse<object>.Error("Erreur lors de la création"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] MatiereUpdateDto matiereDto)
        {
            try
            {
                if (matiereDto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                var existing = _matiereRepo.GetById(id);
                if (existing == null)
                    return Ok(ApiResponse<object>.Error("Matière non trouvée"));

                if (string.IsNullOrWhiteSpace(matiereDto.Nom))
                    return Ok(ApiResponse<object>.Error("Le nom de la matière est requis"));

                if (_matiereRepo.NomExists(matiereDto.Nom, id))
                    return Ok(ApiResponse<object>.Error("Une autre matière avec ce nom existe déjà"));

                var matiere = new Matiere
                {
                    Id = id,
                    Nom = matiereDto.Nom.Trim()
                };

                int result = _matiereRepo.Update(matiere);
                if (result > 0)
                {
                    var updated = _matiereRepo.GetById(id);
                    return Ok(ApiResponse<Matiere>.Ok(updated, "Matière modifiée avec succès"));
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
                var existing = _matiereRepo.GetById(id);
                if (existing == null)
                    return Ok(ApiResponse<object>.Error("Matière non trouvée"));

                int result = _matiereRepo.Delete(id);
                if (result == -1)
                    return Ok(ApiResponse<object>.Error("Impossible de supprimer : cette matière est utilisée dans des cours"));
                if (result > 0)
                    return Ok(ApiResponse<object>.Ok(null, "Matière supprimée avec succès"));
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
                var stats = _matiereRepo.GetStatistics();
                return Ok(ApiResponse<object>.Ok(stats));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }
    }
}