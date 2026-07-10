using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "scolarite")]
    public class ScolariteController : ControllerBase
    {
        private readonly SalleRepository _salleRepo;
        private readonly EnseignantRepository _enseignantRepo;
        private readonly GroupeRepository _groupeRepo;
        private readonly MatiereRepository _matiereRepo;
        private readonly EmploiDuTempsRepository _emploiRepo;

        public ScolariteController(IConfiguration configuration)
        {
            _salleRepo = new SalleRepository(configuration);    
            _enseignantRepo = new EnseignantRepository(configuration);
            _groupeRepo = new GroupeRepository(configuration);
            _matiereRepo = new MatiereRepository(configuration);
            _emploiRepo = new EmploiDuTempsRepository(configuration);
        }

        [HttpGet("stats")]
        public IActionResult GetStats()
        {
            var stats = new
            {
                Salles = _salleRepo.GetAll().Count,
                Enseignants = _enseignantRepo.GetAll().Count,
                Groupes = _groupeRepo.GetAll().Count,
                Matieres = _matiereRepo.GetAll().Count,
                Cours = _emploiRepo.GetTotalCount()
            };
            return Ok(ApiResponse<object>.Ok(stats));
        }
    }
}