using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using System;
using System.Linq;
using Microsoft.Extensions.Configuration;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "scolarite")]
    public class DashboardController : ControllerBase
    {
        private readonly SalleRepository _salleRepo;
        private readonly EnseignantRepository _enseignantRepo;
        private readonly GroupeRepository _groupeRepo;
        private readonly MatiereRepository _matiereRepo;
        private readonly UtilisateurRepository _utilisateurRepo;
        private readonly EmploiDuTempsRepository _emploiRepo;
        private readonly DemandeCompteRepository _demandeRepo;

        public DashboardController(IConfiguration configuration)
        {
            _salleRepo = new SalleRepository(configuration);
            _enseignantRepo = new EnseignantRepository(configuration);
            _groupeRepo = new GroupeRepository(configuration);
            _matiereRepo = new MatiereRepository(configuration);
            _utilisateurRepo = new UtilisateurRepository(configuration);
            _emploiRepo = new EmploiDuTempsRepository(configuration);
            _demandeRepo = new DemandeCompteRepository(configuration);
        }

        // ─── GET: api/Dashboard/stats ──────────────────────────────────────
        [HttpGet("stats")]
        public IActionResult GetStats()
        {
            try
            {
                var emplois = _emploiRepo.GetAll();
                var examens = _emploiRepo.GetExamens();
                var demandesEnAttente = _demandeRepo.GetDemandesEnAttente();
                var demandesTraitees = _demandeRepo.GetDemandesTraitees();

                var stats = new
                {
                    Salles = _salleRepo.GetAll().Count,
                    Enseignants = _enseignantRepo.GetAll().Count,
                    Groupes = _groupeRepo.GetAll().Count,
                    Matieres = _matiereRepo.GetAll().Count,
                    Cours = emplois.Count(e => e.TypeCours == "Cours"),
                    Examens = examens.Count,
                    DemandesEnAttente = demandesEnAttente.Count,
                    DemandesTraitees = demandesTraitees.Count,
                    Utilisateurs = _utilisateurRepo.GetAll().Count
                };
                return Ok(new { success = true, data = stats });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── GET: api/Dashboard/charts ─────────────────────────────────────
        [HttpGet("charts")]
        public IActionResult GetChartsData()
        {
            try
            {
                var groupes = _groupeRepo.GetAll();
                var matieres = _matiereRepo.GetAll();
                var utilisateurs = _utilisateurRepo.GetAll();
                var emplois = _emploiRepo.GetAll();
                var examens = _emploiRepo.GetExamens();
                var demandesEnAttente = _demandeRepo.GetDemandesEnAttente();
                var demandesTraitees = _demandeRepo.GetDemandesTraitees();

                // Distribution par niveau
                var niveauDistribution = groupes
                    .GroupBy(g => g.Niveau)
                    .Select(g => new { Niveau = g.Key ?? "Non défini", Count = g.Count() })
                    .OrderBy(g => g.Niveau)
                    .ToList();

                // Distribution par filière
                var filiereDistribution = groupes
                    .GroupBy(g => g.Filiere)
                    .Select(g => new { Filiere = g.Key ?? "Non défini", Count = g.Count() })
                    .OrderByDescending(g => g.Count)
                    .ToList();

                // Distribution par session d'examen
                var sessionDistribution = examens
                    .GroupBy(e => e.Session ?? "Normale")
                    .Select(g => new { Session = g.Key, Count = g.Count() })
                    .ToList();

                // Évolution mensuelle des cours (12 derniers mois)
                var monthlyCours = emplois
                    .Where(e => e.TypeCours == "Cours")
                    .GroupBy(e => new { e.DateDebut.Year, e.DateDebut.Month })
                    .Select(g => new {
                        Mois = $"{g.Key.Month:D2}/{g.Key.Year}",
                        Count = g.Count()
                    })
                    .OrderBy(g => g.Mois)
                    .Take(12)
                    .ToList();

                // Statistiques des demandes
                var demandeStats = new
                {
                    EnAttente = demandesEnAttente.Count,
                    Acceptees = demandesTraitees.Count(d => d.Statut == "accepté"),
                    Refusees = demandesTraitees.Count(d => d.Statut == "refusé")
                };

                // Statistiques des utilisateurs par rôle
                var roleDistribution = utilisateurs
                    .GroupBy(u => u.Role)
                    .Select(g => new { Role = g.Key ?? "Non défini", Count = g.Count() })
                    .ToList();

                var data = new
                {
                    NiveauDistribution = niveauDistribution,
                    FiliereDistribution = filiereDistribution,
                    SessionDistribution = sessionDistribution,
                    MonthlyCours = monthlyCours,
                    DemandeStats = demandeStats,
                    RoleDistribution = roleDistribution,
                    TotalCours = emplois.Count(e => e.TypeCours == "Cours"),
                    TotalExamens = examens.Count,
                    TotalDemandes = demandesEnAttente.Count + demandesTraitees.Count
                };

                return Ok(new { success = true, data = data });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // ─── GET: api/Dashboard/recent-activity ──────────────────────────
        [HttpGet("recent-activity")]
        public IActionResult GetRecentActivity()
        {
            try
            {
                var emplois = _emploiRepo.GetAll()
                    .OrderByDescending(e => e.DateDebut)
                    .Take(10)
                    .Select(e => new
                    {
                        e.Id,
                        MatiereNom = e.MatiereNom ?? "",
                        EnseignantNom = e.EnseignantNom ?? "",
                        SalleNom = e.SalleNom ?? "",
                        GroupeNom = e.GroupeNom ?? "",
                        e.DateDebut,
                        HeureDebut = e.HeureDebut.ToString(),
                        Type = e.TypeCours ?? "Cours",
                        Statut = e.DateFin.HasValue && e.DateFin.Value < DateTime.Now ? "Terminé" : "Planifié",
                        Nom = "",
                        Prenom = "",
                        Date = e.DateDebut
                    })
                    .ToList();

                var demandes = _demandeRepo.GetDemandesEnAttente()
                    .Concat(_demandeRepo.GetDemandesTraitees())
                    .OrderByDescending(d => d.DateDemande)
                    .Take(10)
                    .Select(d => new
                    {
                        Id = d.Id,
                        MatiereNom = "",
                        EnseignantNom = "",
                        SalleNom = "",
                        GroupeNom = "",
                        DateDebut = d.DateDemande ?? DateTime.Now,
                        HeureDebut = "",
                        Type = "Demande",
                        Statut = d.Statut ?? "en_attente",
                        Nom = d.Nom ?? "",
                        Prenom = d.Prenom ?? "",
                        Date = d.DateDemande ?? DateTime.Now
                    })
                    .ToList();

                var activity = emplois
                    .Concat(demandes)
                    .OrderByDescending(a => a.Date)
                    .Take(15)
                    .ToList();

                return Ok(new { success = true, data = activity });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }
}