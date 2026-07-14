using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "scolarite")]
    public class MatiereEnseignantController : ControllerBase
    {
        private readonly MatiereEnseignantRepository _matiereEnseignantRepo;

        public MatiereEnseignantController(IConfiguration configuration)
        {
            _matiereEnseignantRepo = new MatiereEnseignantRepository(configuration);
        }

        [HttpPost]
        public IActionResult Create([FromBody] MatiereEnseignantCreateDto dto)
        {
            try
            {
                if (dto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                if (_matiereEnseignantRepo.Exists(dto.MatiereId, dto.EnseignantId))
                    return Ok(ApiResponse<object>.Error("Cet enseignant est déjà assigné à cette matière"));

                var result = _matiereEnseignantRepo.Add(dto.MatiereId, dto.EnseignantId);
                if (result > 0)
                    return Ok(ApiResponse<object>.Ok(null, "Enseignant assigné avec succès"));
                return Ok(ApiResponse<object>.Error("Erreur lors de l'assignation"));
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
                var result = _matiereEnseignantRepo.Delete(id);
                if (result > 0)
                    return Ok(ApiResponse<object>.Ok(null, "Enseignant retiré avec succès"));
                return Ok(ApiResponse<object>.Error("Erreur lors du retrait"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }
    }
}