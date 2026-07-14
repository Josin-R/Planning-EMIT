using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;

namespace EMIT_API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EmploiController : ControllerBase
    {
        private readonly EmploiDuTempsRepository _repository;

        public EmploiController(EmploiDuTempsRepository repository)
        {
            _repository = repository;
        }

        // ─── GET: api/Emploi/all ─────────────────────────────────────────────
        [HttpGet("all")]
        public IActionResult GetAll()
        {
            try
            {
                var emplois = _repository.GetAll();
                return Ok(new
                {
                    success = true,
                    data = emplois,
                    count = emplois.Count,
                    message = "Tous les cours récupérés avec succès"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/actifs ──────────────────────────────────────────
        [HttpGet("actifs")]
        public IActionResult GetActifs()
        {
            try
            {
                var emplois = _repository.GetActifs();
                return Ok(new
                {
                    success = true,
                    data = emplois,
                    count = emplois.Count,
                    message = "Cours actifs récupérés"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi?date=2024-01-01 ───────────────────────────────
        [HttpGet]
        public IActionResult GetByDate([FromQuery] DateTime date)
        {
            try
            {
                var emplois = _repository.GetByDate(date);
                return Ok(new
                {
                    success = true,
                    data = emplois,
                    count = emplois.Count,
                    message = "Cours récupérés"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/range?startDate=2024-01-01&endDate=2024-01-31 ──
        [HttpGet("range")]
        public IActionResult GetByDateRange([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            try
            {
                var emplois = _repository.GetByDateRange(startDate, endDate);
                return Ok(new
                {
                    success = true,
                    data = emplois,
                    count = emplois.Count,
                    message = "Cours récupérés"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/groupe/{groupeId} ──────────────────────────────
        [HttpGet("groupe/{groupeId}")]
        public IActionResult GetByGroupe(int groupeId, [FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            try
            {
                var emplois = _repository.GetByGroupe(groupeId, startDate, endDate);
                return Ok(new
                {
                    success = true,
                    data = emplois,
                    count = emplois.Count,
                    message = "Cours récupérés"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/enseignant/{enseignantId} ──────────────────────
        [HttpGet("enseignant/{enseignantId}")]
        public IActionResult GetByEnseignant(int enseignantId, [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null)
        {
            try
            {
                Console.WriteLine($"=== GetByEnseignant ===");
                Console.WriteLine($"EnseignantId: {enseignantId}");
                Console.WriteLine($"StartDate: {startDate}");
                Console.WriteLine($"EndDate: {endDate}");

                if (!startDate.HasValue)
                {
                    startDate = DateTime.Now.AddMonths(-6);
                }
                if (!endDate.HasValue)
                {
                    endDate = DateTime.Now.AddMonths(12);
                }

                var emplois = _repository.GetByEnseignant(enseignantId, startDate.Value, endDate.Value);

                var result = emplois.Select(e => new
                {
                    e.Id,
                    e.DateDebut,
                    e.DateFin,
                    e.JourDeLaSemaine,
                    HeureDebut = e.HeureDebut.ToString(@"hh\:mm"),
                    HeureFin = e.HeureFin.ToString(@"hh\:mm"),
                    e.MatiereId,
                    e.SalleId,
                    e.GroupeId,
                    e.EnseignantId,
                    e.TypeCours,
                    e.Session,
                    MatiereNom = e.MatiereNom ?? "Sans matière",
                    SalleNom = e.SalleNom ?? "Sans salle",
                    GroupeNom = e.GroupeNom ?? "Sans groupe",
                    EnseignantNom = e.EnseignantNom ?? "Enseignant",
                    Jour = e.DateDebut.ToString("yyyy-MM-dd"),
                    DateDebutStr = e.DateDebut.ToString("yyyy-MM-dd"),
                    DateFinStr = e.DateFin?.ToString("yyyy-MM-dd") ?? null
                }).ToList();

                Console.WriteLine($"📊 {result.Count} cours trouvés pour l'enseignant {enseignantId}");

                return Ok(new
                {
                    success = true,
                    data = result,
                    count = result.Count,
                    message = "Cours récupérés"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetByEnseignant: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/{id} ────────────────────────────────────────────
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            try
            {
                var emploi = _repository.GetById(id);
                if (emploi == null)
                {
                    return NotFound(new { success = false, message = "Cours non trouvé" });
                }
                return Ok(new
                {
                    success = true,
                    data = emploi,
                    message = "Cours récupéré"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── POST: api/Emploi (CORRIGÉ avec priorité pour examens) ──────────
        [HttpPost]
        public IActionResult Create([FromBody] EmploiDuTempsCreateDto dto)
        {
            try
            {
                Console.WriteLine("========================================");
                Console.WriteLine("=== CREATE RECEIVED ===");
                Console.WriteLine($"DateDebut: {dto.DateDebut}");
                Console.WriteLine($"DateFin: {dto.DateFin}");
                Console.WriteLine($"JourDeLaSemaine: {dto.JourDeLaSemaine}");
                Console.WriteLine($"HeureDebut: {dto.HeureDebut}");
                Console.WriteLine($"HeureFin: {dto.HeureFin}");
                Console.WriteLine($"MatiereId: {dto.MatiereId}");
                Console.WriteLine($"EnseignantId: {dto.EnseignantId}");
                Console.WriteLine($"SalleId: {dto.SalleId}");
                Console.WriteLine($"GroupeId: {dto.GroupeId}");
                Console.WriteLine($"TypeCours: {dto.TypeCours}");
                Console.WriteLine($"Session: {dto.Session}");
                Console.WriteLine("========================================");

                // ─── VALIDATION ──────────────────────────────────────────────────
                if (dto.JourDeLaSemaine < 1 || dto.JourDeLaSemaine > 7)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = $"JourDeLaSemaine doit être entre 1 et 7, reçu: {dto.JourDeLaSemaine}"
                    });
                }

                if (dto.DateDebut == DateTime.MinValue)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "DateDebut est requis"
                    });
                }

                if (dto.MatiereId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "MatiereId doit être supérieur à 0"
                    });
                }

                if (dto.SalleId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "SalleId doit être supérieur à 0"
                    });
                }

                if (dto.GroupeId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "GroupeId doit être supérieur à 0"
                    });
                }

                if (dto.EnseignantId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "EnseignantId doit être supérieur à 0"
                    });
                }

                // ─── VALIDATION DES HEURES ──────────────────────────────────────
                TimeSpan heureDebut, heureFin;
                try
                {
                    if (dto.HeureDebut.Contains(":"))
                    {
                        var parts = dto.HeureDebut.Split(':');
                        if (parts.Length == 2)
                            heureDebut = new TimeSpan(int.Parse(parts[0]), int.Parse(parts[1]), 0);
                        else
                            heureDebut = TimeSpan.Parse(dto.HeureDebut);
                    }
                    else
                    {
                        heureDebut = TimeSpan.Parse(dto.HeureDebut);
                    }

                    if (dto.HeureFin.Contains(":"))
                    {
                        var parts = dto.HeureFin.Split(':');
                        if (parts.Length == 2)
                            heureFin = new TimeSpan(int.Parse(parts[0]), int.Parse(parts[1]), 0);
                        else
                            heureFin = TimeSpan.Parse(dto.HeureFin);
                    }
                    else
                    {
                        heureFin = TimeSpan.Parse(dto.HeureFin);
                    }
                }
                catch (Exception ex)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = $"Format d'heure invalide: {ex.Message}. Utilisez HH:mm ou HH:mm:ss"
                    });
                }

                if (heureDebut >= heureFin)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "L'heure de début doit être avant l'heure de fin"
                    });
                }

                // ─── DÉTERMINER SI C'EST UN EXAMEN (PRIORITAIRE) ────────────────
                bool estExamen = dto.TypeCours == "Examen";

                // ─── CRÉATION DE L'OBJET ────────────────────────────────────────
                var emploi = new EmploiDuTemps
                {
                    DateDebut = dto.DateDebut,
                    DateFin = dto.DateFin,
                    JourDeLaSemaine = dto.JourDeLaSemaine,
                    HeureDebut = heureDebut,
                    HeureFin = heureFin,
                    MatiereId = dto.MatiereId,
                    SalleId = dto.SalleId,
                    GroupeId = dto.GroupeId,
                    EnseignantId = dto.EnseignantId,
                    TypeCours = string.IsNullOrEmpty(dto.TypeCours) ? "Cours" : dto.TypeCours,
                    Session = string.IsNullOrEmpty(dto.Session) ? "Normale" : dto.Session,
                    EstPrioritaire = estExamen // ⭐ Les examens sont automatiquement prioritaires
                };

                // ─── VÉRIFICATION DES CONFLITS ──────────────────────────────────
                bool hasConflit = false;
                List<EmploiDuTemps> conflits = new List<EmploiDuTemps>();

                try
                {
                    hasConflit = _repository.CheckConflit(emploi);
                    if (hasConflit)
                    {
                        conflits = _repository.GetConflits(emploi);
                        var messages = conflits.Select(c =>
                            $"Conflit avec {c.MatiereNom} ({c.TypeCours}) de {c.HeureDebut} à {c.HeureFin}"
                        ).ToList();

                        // Si c'est un examen, on ne bloque pas, on gère les conflits
                        if (!estExamen)
                        {
                            return BadRequest(new
                            {
                                success = false,
                                message = "Des conflits ont été détectés",
                                conflits = messages
                            });
                        }
                        else
                        {
                            Console.WriteLine($"📌 Examen détecté - traitement prioritaire des conflits");
                            // On continue pour ajouter l'examen et gérer les conflits
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"⚠️ Erreur vérification conflits: {ex.Message}");
                }

                // ─── AJOUT ────────────────────────────────────────────────────────
                int id;
                if (estExamen)
                {
                    // ⭐ Utiliser AddAvecPriorite pour les examens
                    // Cela va automatiquement :
                    // 1. Marquer l'examen comme prioritaire
                    // 2. Mettre en pause les cours normaux en conflit
                    // 3. Signaler les examens en conflit à reprogrammer
                    id = _repository.AddAvecPriorite(emploi);
                }
                else
                {
                    id = _repository.Add(emploi);
                }

                if (id > 0)
                {
                    var created = _repository.GetById(id);

                    // Si c'était un examen avec conflits, on ajoute un message d'info
                    if (estExamen && hasConflit)
                    {
                        return Ok(new
                        {
                            success = true,
                            data = created,
                            message = "Examen ajouté avec succès. Les cours en conflit ont été automatiquement mis en pause.",
                            conflitsResolus = conflits.Select(c => c.MatiereNom).ToList()
                        });
                    }

                    return Ok(new
                    {
                        success = true,
                        data = created,
                        message = emploi.TypeCours == "Examen" ? "Examen ajouté avec succès" : "Cours ajouté avec succès"
                    });
                }

                return BadRequest(new
                {
                    success = false,
                    message = "Erreur lors de l'ajout du cours"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur Create: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur interne: {ex.Message}"
                });
            }
        }

        // ─── POST: api/Emploi/prioritaire ─────────────────────────────────────
        [HttpPost("prioritaire")]
        public IActionResult CreateAvecPriorite([FromBody] EmploiDuTemps emploi)
        {
            try
            {
                // S'assurer que le cours est marqué comme prioritaire
                emploi.EstPrioritaire = true;

                int id = _repository.AddAvecPriorite(emploi);
                if (id > 0)
                {
                    var created = _repository.GetById(id);
                    return Ok(new
                    {
                        success = true,
                        data = created,
                        message = "Cours prioritaire ajouté et conflits gérés"
                    });
                }

                return BadRequest(new
                {
                    success = false,
                    message = "Erreur lors de la création"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur CreateAvecPriorite: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── POST: api/Emploi/prioritaire-semaine ─────────────────────────────
        [HttpPost("prioritaire-semaine")]
        public IActionResult CreatePrioritaireSemaine([FromBody] PrioritaireSemaineDto dto)
        {
            try
            {
                var template = new EmploiDuTemps
                {
                    HeureDebut = TimeSpan.Parse(dto.HeureDebut),
                    HeureFin = TimeSpan.Parse(dto.HeureFin),
                    MatiereId = dto.MatiereId,
                    SalleId = dto.SalleId,
                    GroupeId = dto.GroupeId,
                    EnseignantId = dto.EnseignantId,
                    TypeIntervenant = dto.TypeIntervenant,
                    EstPrioritaire = true // ⭐ Toujours prioritaire
                };

                var ids = _repository.AddPrioritaireSemaine(template, dto.DateDebut, dto.DateFin);

                if (ids.Count > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        data = new { ids },
                        message = $"{ids.Count} jour(s) bloqué(s) et conflits gérés"
                    });
                }
                return Ok(new
                {
                    success = false,
                    message = "Aucun jour ouvré trouvé dans cette plage"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur CreatePrioritaireSemaine: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/examens-a-reprogrammer ───────────────────────────
        [HttpGet("examens-a-reprogrammer")]
        public IActionResult GetExamensAReprogrammer()
        {
            try
            {
                var examens = _repository.GetExamensAReprogrammer();
                return Ok(new
                {
                    success = true,
                    data = examens,
                    count = examens.Count,
                    message = "Examens à reprogrammer récupérés"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetExamensAReprogrammer: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── PUT: api/Emploi/examens-a-reprogrammer/{id}/traiter ─────────────
        [HttpPut("examens-a-reprogrammer/{id}/traiter")]
        public IActionResult TraiterExamen(int id)
        {
            try
            {
                var result = _repository.MarquerExamenTraite(id);
                return Ok(new
                {
                    success = result > 0,
                    message = result > 0 ? "Examen marqué comme traité" : "Aucune modification"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur TraiterExamen: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/avec-exclusions ──────────────────────────────────
        [HttpGet("avec-exclusions")]
        public IActionResult GetAllAvecExclusions()
        {
            try
            {
                var emplois = _repository.GetAll();
                var ids = emplois.Select(e => e.Id).ToList();
                var exclusions = _repository.GetPeriodesExclusionPourCours(ids);

                var resultat = emplois.Select(e => new
                {
                    e.Id,
                    e.DateDebut,
                    e.DateFin,
                    e.JourDeLaSemaine,
                    e.HeureDebut,
                    e.HeureFin,
                    e.MatiereId,
                    e.SalleId,
                    e.GroupeId,
                    e.EnseignantId,
                    e.TypeCours,
                    e.Session,
                    e.MatiereNom,
                    e.SalleNom,
                    e.GroupeNom,
                    e.EnseignantNom,
                    e.EstPrioritaire,
                    PeriodesExclusion = exclusions.ContainsKey(e.Id)
                        ? exclusions[e.Id].Select(p => new { DateDebut = p.debut.ToString("yyyy-MM-dd"), DateFin = p.fin.ToString("yyyy-MM-dd") })
                        : Enumerable.Empty<object>()
                });

                return Ok(new
                {
                    success = true,
                    data = resultat,
                    count = emplois.Count,
                    message = "Cours avec périodes d'exclusion récupérés"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetAllAvecExclusions: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── GET: api/Emploi/examens ──────────────────────────────────────────
        [HttpGet("examens")]
        public IActionResult GetExamens()
        {
            try
            {
                var examens = _repository.GetExamens();
                return Ok(new
                {
                    success = true,
                    data = examens,
                    count = examens.Count,
                    message = "Examens récupérés"
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur GetExamens: {ex.Message}");
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── PUT: api/Emploi/{id} ─────────────────────────────────────────────
        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] EmploiDuTempsUpdateDto dto)
        {
            try
            {
                if (id != dto.Id)
                {
                    return BadRequest(new { success = false, message = "ID du cours ne correspond pas" });
                }

                var existing = _repository.GetById(id);
                if (existing == null)
                {
                    return NotFound(new { success = false, message = "Cours non trouvé" });
                }

                if (dto.JourDeLaSemaine < 1 || dto.JourDeLaSemaine > 7)
                {
                    return BadRequest(new { success = false, message = "Le jour de la semaine doit être entre 1 et 7" });
                }

                var heureDebut = TimeSpan.Parse(dto.HeureDebut);
                var heureFin = TimeSpan.Parse(dto.HeureFin);
                if (heureDebut >= heureFin)
                {
                    return BadRequest(new { success = false, message = "L'heure de début doit être avant l'heure de fin" });
                }

                bool estExamen = dto.TypeCours == "Examen";

                var emploi = new EmploiDuTemps
                {
                    Id = id,
                    DateDebut = dto.DateDebut,
                    DateFin = dto.DateFin,
                    JourDeLaSemaine = dto.JourDeLaSemaine,
                    HeureDebut = heureDebut,
                    HeureFin = heureFin,
                    MatiereId = dto.MatiereId,
                    SalleId = dto.SalleId,
                    GroupeId = dto.GroupeId,
                    EnseignantId = dto.EnseignantId,
                    TypeCours = dto.TypeCours ?? "Cours",
                    Session = dto.Session ?? "Normale",
                    EstPrioritaire = estExamen // ⭐ Les examens sont prioritaires
                };

                // Pour les cours non-examens, on vérifie les conflits
                if (!estExamen)
                {
                    if (_repository.CheckConflit(emploi))
                    {
                        var conflits = _repository.GetConflits(emploi);
                        var messages = conflits.Select(c =>
                            $"Conflit avec {c.MatiereNom} de {c.HeureDebut} à {c.HeureFin}"
                        ).ToList();

                        return BadRequest(new
                        {
                            success = false,
                            message = "Des conflits ont été détectés",
                            conflits = messages
                        });
                    }
                }

                var result = _repository.Update(emploi);
                if (result > 0)
                {
                    var updated = _repository.GetById(id);
                    return Ok(new
                    {
                        success = true,
                        data = updated,
                        message = "Cours modifié avec succès"
                    });
                }
                return BadRequest(new { success = false, message = "Erreur lors de la modification" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── PATCH: api/Emploi/{id}/cloturer ─────────────────────────────────
        [HttpPatch("{id}/cloturer")]
        public IActionResult Cloturer(int id, [FromQuery] DateTime dateFin)
        {
            try
            {
                var existing = _repository.GetById(id);
                if (existing == null)
                {
                    return NotFound(new { success = false, message = "Cours non trouvé" });
                }

                if (dateFin < existing.DateDebut)
                {
                    return BadRequest(new { success = false, message = "La date de fin ne peut pas être avant la date de début" });
                }

                var result = _repository.Cloturer(id, dateFin);
                if (result > 0)
                {
                    var updated = _repository.GetById(id);
                    return Ok(new
                    {
                        success = true,
                        data = updated,
                        message = $"Cours clôturé le {dateFin:dd/MM/yyyy}"
                    });
                }
                return BadRequest(new { success = false, message = "Erreur lors de la clôture" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── DELETE: api/Emploi/{id} ──────────────────────────────────────────
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            try
            {
                var existing = _repository.GetById(id);
                if (existing == null)
                {
                    return NotFound(new { success = false, message = "Cours non trouvé" });
                }

                var result = _repository.Delete(id);
                if (result > 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = "Cours supprimé avec succès"
                    });
                }
                return BadRequest(new { success = false, message = "Erreur lors de la suppression" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }

        // ─── POST: api/Emploi/verifier-conflits ──────────────────────────────
        [HttpPost("verifier-conflits")]
        public IActionResult VerifierConflits([FromBody] EmploiDuTempsConflitDto dto)
        {
            try
            {
                var heureDebut = TimeSpan.Parse(dto.HeureDebut);
                var heureFin = TimeSpan.Parse(dto.HeureFin);

                var emploi = new EmploiDuTemps
                {
                    Id = dto.Id ?? 0,
                    DateDebut = dto.DateDebut,
                    DateFin = dto.DateFin,
                    JourDeLaSemaine = dto.JourDeLaSemaine,
                    HeureDebut = heureDebut,
                    HeureFin = heureFin,
                    SalleId = dto.SalleId,
                    GroupeId = dto.GroupeId,
                    EnseignantId = dto.EnseignantId
                };

                var hasConflit = _repository.CheckConflit(emploi);
                var conflits = new List<string>();

                if (hasConflit)
                {
                    var conflitCours = _repository.GetConflits(emploi);
                    foreach (var c in conflitCours)
                    {
                        if (c.SalleId == dto.SalleId)
                            conflits.Add($"La salle {c.SalleNom} est déjà occupée de {c.HeureDebut} à {c.HeureFin} pour {c.MatiereNom}");
                        if (c.GroupeId == dto.GroupeId)
                            conflits.Add($"Le groupe {c.GroupeNom} a déjà un cours de {c.HeureDebut} à {c.HeureFin} pour {c.MatiereNom}");
                        if (c.EnseignantId == dto.EnseignantId)
                            conflits.Add($"L'enseignant {c.EnseignantNom} est déjà occupé de {c.HeureDebut} à {c.HeureFin} pour {c.MatiereNom}");
                    }
                }

                return Ok(new
                {
                    success = true,
                    hasConflits = hasConflit,
                    conflits = conflits.Distinct().ToList(),
                    message = hasConflit ? "Des conflits ont été détectés" : "Aucun conflit détecté"
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = $"Erreur: {ex.Message}"
                });
            }
        }
    }

    // ─── DTO pour la mise à jour ──────────────────────────────────────────────
    public class EmploiDuTempsUpdateDto
    {
        public int Id { get; set; }
        public DateTime DateDebut { get; set; }
        public DateTime? DateFin { get; set; }
        public int JourDeLaSemaine { get; set; }
        public string HeureDebut { get; set; } = string.Empty;
        public string HeureFin { get; set; } = string.Empty;
        public int MatiereId { get; set; }
        public int EnseignantId { get; set; }
        public int SalleId { get; set; }
        public int GroupeId { get; set; }
        public string TypeCours { get; set; } = "Cours";
        public string Session { get; set; } = "Normale";
    }

    // ─── DTO pour la vérification des conflits ──────────────────────────────
    public class EmploiDuTempsConflitDto
    {
        public int? Id { get; set; }
        public DateTime DateDebut { get; set; }
        public DateTime? DateFin { get; set; }
        public int JourDeLaSemaine { get; set; }
        public string HeureDebut { get; set; } = string.Empty;
        public string HeureFin { get; set; } = string.Empty;
        public int MatiereId { get; set; }
        public int EnseignantId { get; set; }
        public int SalleId { get; set; }
        public int GroupeId { get; set; }
    }
}