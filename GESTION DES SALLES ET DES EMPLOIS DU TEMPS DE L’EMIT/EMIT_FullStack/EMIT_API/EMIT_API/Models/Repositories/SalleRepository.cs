// Models/Repositories/SalleRepository.cs
using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;

namespace EMIT_API.Models.Repositories
{
    public class SalleRepository : BaseRepository
    {
        public SalleRepository(IConfiguration configuration) : base(configuration)
        {
        }

        // ─── GET ALL (statut calculé en temps réel) ─────────────────────────
        // ─── GET ALL (statut "maintenant", calculé en temps réel) ───────────────────
        public List<Salle> GetAll()
        {
            var dt = ExecuteQuery(@"
        SELECT Id, Nom, Statut, CreatedAt, UpdatedAt 
        FROM Salles 
        ORDER BY Nom");

            var salles = new List<Salle>();
            foreach (DataRow row in dt.Rows)
            {
                var salle = MapToSalle(row);
                salle.Statut = CalculerStatutActuel(salle);
                salles.Add(salle);
            }
            return salles;
        }

        // ─── GET ALL AVEC STATUT À UNE DATE/HEURE CHOISIE (recherche globale) ───────
        public List<Salle> GetAllAvecStatutAMoment(DateTime date, TimeSpan heure)
        {
            var dt = ExecuteQuery(@"
        SELECT Id, Nom, Statut, CreatedAt, UpdatedAt 
        FROM Salles 
        ORDER BY Nom");

            var salles = new List<Salle>();
            foreach (DataRow row in dt.Rows)
            {
                var salle = MapToSalle(row);
                if (salle.Statut != "maintenance")
                {
                    bool occupee = IsOccupeAMoment(salle.Id, date, heure);
                    salle.Statut = occupee ? "indisponible" : "disponible";
                }
                salles.Add(salle);
            }
            return salles;
        }

        // ─── GET BY ID (statut calculé en temps réel) ───────────────────────
        public Salle? GetById(int id)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, Nom, Statut, CreatedAt, UpdatedAt 
                FROM Salles 
                WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            if (dt.Rows.Count > 0)
            {
                var salle = MapToSalle(dt.Rows[0]);
                salle.Statut = CalculerStatutActuel(salle);
                return salle;
            }
            return null;
        }

        // ─── GET AVAILABLE (filtré après calcul) ─────────────────────────────
        public List<Salle> GetAvailable()
        {
            return GetAll().Where(s => s.Statut == "disponible").ToList();
        }

        // ─── CALCULE LE STATUT RÉEL "MAINTENANT" D'UNE SALLE ────────────────
        private string CalculerStatutActuel(Salle salle)
        {
            if (salle.Statut == "maintenance") return "maintenance";

            var maintenant = DateTime.Now;
            bool occupee = IsOccupeAMoment(salle.Id, maintenant, maintenant.TimeOfDay);
            return occupee ? "indisponible" : "disponible";
        }

        // ─── VÉRIFIE SI LA SALLE EST OCCUPÉE À UN INSTANT PRÉCIS ─────────────
        private bool IsOccupeAMoment(int salleId, DateTime date, TimeSpan heure)
        {
            int jourSemaine = GetJourSemaine(date);
            if (jourSemaine == 0) return false;

            string query = @"
        SELECT COUNT(*) 
        FROM EmploiDuTemps e
        WHERE e.SalleId = @SalleId 
            AND e.JourDeLaSemaine = @JourSemaine
            AND e.DateDebut <= @Date
            AND (e.DateFin IS NULL OR e.DateFin >= @Date)
            AND e.HeureDebut <= @Heure
            AND e.HeureFin > @Heure
            AND NOT EXISTS (
                SELECT 1 FROM PeriodesExclusion pe
                WHERE pe.EmploiDuTempsId = e.Id
                    AND @Date BETWEEN pe.DateDebut AND pe.DateFin
            )";

            var parameters = new[]
            {
        new SqlParameter("@SalleId", salleId),
        new SqlParameter("@Date", date.Date),
        new SqlParameter("@JourSemaine", jourSemaine),
        new SqlParameter("@Heure", heure)
    };

            var result = ExecuteScalar(query, parameters);
            return result != null && Convert.ToInt32(result) > 0;
        }

        // ─── GET DISPONIBILITE COMPLETE (grille horaire 7h-20h) ─────────────
        public object GetDisponibiliteComplete(int salleId, DateTime date)
        {
            var salle = GetById(salleId);
            if (salle == null)
            {
                return new
                {
                    Salle = (object?)null,
                    Date = date.ToString("dd/MM/yyyy"),
                    Creneaux = new List<object>(),
                    TotalCours = 0,
                    TotalIndisponibilites = 0,
                    EstOccupe = false
                };
            }

            var cours = GetCoursForSalle(salleId, date);
            var indisponibilites = GetIndisponibilitesForSalle(salleId, date);
            var creneaux = new List<object>();

            for (int h = 7; h < 20; h++)
            {
                var heureDebut = new TimeOnly(h, 0);
                var heureFin = new TimeOnly(h + 1, 0);
                var estOccupe = false;
                object? coursInfo = null;
                object? indispoInfo = null;
                string? type = null;

                foreach (var c in cours)
                {
                    var cDebut = new TimeOnly(c.HeureDebut.Hours, c.HeureDebut.Minutes);
                    var cFin = new TimeOnly(c.HeureFin.Hours, c.HeureFin.Minutes);

                    if (cDebut < heureFin && cFin > heureDebut)
                    {
                        estOccupe = true;
                        coursInfo = new
                        {
                            c.Id,
                            HeureDebut = c.HeureDebut.ToString(@"hh\:mm"),
                            HeureFin = c.HeureFin.ToString(@"hh\:mm"),
                            DateDebut = c.DateDebut.ToString("dd/MM/yyyy"),
                            DateFin = c.DateFin?.ToString("dd/MM/yyyy"),
                            c.MatiereNom,
                            c.GroupeNom,
                            c.EnseignantNom,
                            c.TypeCours,
                            c.Session
                        };
                        type = "cours";
                        break;
                    }
                }

                if (!estOccupe)
                {
                    foreach (var ind in indisponibilites)
                    {
                        var iDebut = TimeOnly.Parse(ind.HeureDebut);
                        var iFin = TimeOnly.Parse(ind.HeureFin);

                        if (iDebut < heureFin && iFin > heureDebut)
                        {
                            estOccupe = true;
                            indispoInfo = ind;
                            type = "indisponible";
                            break;
                        }
                    }
                }

                creneaux.Add(new
                {
                    HeureDebut = heureDebut.ToString("HH:mm"),
                    HeureFin = heureFin.ToString("HH:mm"),
                    EstOccupe = estOccupe,
                    Type = type,
                    Cours = coursInfo,
                    Indisponibilite = indispoInfo
                });
            }

            var salleUpdated = GetById(salleId);

            return new
            {
                Salle = new { salleUpdated?.Id, salleUpdated?.Nom, salleUpdated?.Statut },
                Date = date.Date.ToString("dd/MM/yyyy"),
                Creneaux = creneaux,
                TotalCours = cours.Count,
                TotalIndisponibilites = indisponibilites.Count,
                EstOccupe = cours.Count > 0 || indisponibilites.Count > 0
            };
        }

        // ─── GET COURS FOR SALLE ────────────────────────────────────────────
        private List<EmploiDuTemps> GetCoursForSalle(int salleId, DateTime date)
        {
            var result = new List<EmploiDuTemps>();
            int jourSemaine = GetJourSemaine(date);

            string query = @"
                SELECT 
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
                    e.Jour,
                    m.Nom AS MatiereNom,
                    s.Nom AS SalleNom,
                    CONCAT(g.Filiere, ' - ', g.Niveau, ' - ', g.Parcours) AS GroupeNom,
                    CONCAT(en.Titre, ' ', en.NomAppel) AS EnseignantNom
                FROM EmploiDuTemps e
                INNER JOIN Matieres m ON e.MatiereId = m.Id
                INNER JOIN Salles s ON e.SalleId = s.Id
                INNER JOIN Groupes g ON e.GroupeId = g.Id
                INNER JOIN Enseignants en ON e.EnseignantId = en.Id
                WHERE e.SalleId = @SalleId 
                    AND e.JourDeLaSemaine = @JourSemaine
                    AND e.DateDebut <= @Date
                    AND (e.DateFin IS NULL OR e.DateFin >= @Date)
                ORDER BY e.HeureDebut";

            var parameters = new[]
            {
                new SqlParameter("@SalleId", salleId),
                new SqlParameter("@Date", date.Date),
                new SqlParameter("@JourSemaine", jourSemaine)
            };

            var dt = ExecuteQuery(query, parameters);

            foreach (DataRow row in dt.Rows)
            {
                result.Add(new EmploiDuTemps
                {
                    Id = Convert.ToInt32(row["Id"]),
                    DateDebut = Convert.ToDateTime(row["DateDebut"]),
                    DateFin = row["DateFin"] != DBNull.Value ? Convert.ToDateTime(row["DateFin"]) : null,
                    JourDeLaSemaine = Convert.ToInt32(row["JourDeLaSemaine"]),
                    HeureDebut = (TimeSpan)row["HeureDebut"],
                    HeureFin = (TimeSpan)row["HeureFin"],
                    MatiereId = Convert.ToInt32(row["MatiereId"]),
                    SalleId = Convert.ToInt32(row["SalleId"]),
                    GroupeId = Convert.ToInt32(row["GroupeId"]),
                    EnseignantId = Convert.ToInt32(row["EnseignantId"]),
                    TypeCours = row["TypeCours"]?.ToString() ?? "Cours",
                    Session = row["Session"]?.ToString() ?? "Normale",
                    Jour = row["Jour"] != DBNull.Value ? Convert.ToDateTime(row["Jour"]) : null,
                    MatiereNom = row["MatiereNom"]?.ToString() ?? "—",
                    SalleNom = row["SalleNom"]?.ToString() ?? "—",
                    GroupeNom = row["GroupeNom"]?.ToString() ?? "—",
                    EnseignantNom = row["EnseignantNom"]?.ToString() ?? "—"
                });
            }

            return result;
        }

        // ─── GET INDISPONIBILITES FOR SALLE ─────────────────────────────────
        private List<dynamic> GetIndisponibilitesForSalle(int salleId, DateTime date)
        {
            var result = new List<dynamic>();
            int jourSemaine = GetJourSemaine(date);

            string query = @"
                SELECT DISTINCT
                    i.Id, i.HeureDebut, i.HeureFin, i.Raison,
                    CONCAT(en.Titre, ' ', en.NomAppel) AS EnseignantNom
                FROM Indisponibilites i
                INNER JOIN Enseignants en ON i.EnseignantId = en.Id
                INNER JOIN EmploiDuTemps e ON e.EnseignantId = i.EnseignantId
                WHERE e.SalleId = @SalleId
                    AND i.Jour = @Date
                    AND e.JourDeLaSemaine = @JourSemaine
                    AND e.DateDebut <= @Date
                    AND (e.DateFin IS NULL OR e.DateFin >= @Date)
                ORDER BY i.HeureDebut";

            var parameters = new[]
            {
                new SqlParameter("@SalleId", salleId),
                new SqlParameter("@Date", date.Date),
                new SqlParameter("@JourSemaine", jourSemaine)
            };

            var dt = ExecuteQuery(query, parameters);

            foreach (DataRow row in dt.Rows)
            {
                result.Add(new
                {
                    Id = Convert.ToInt32(row["Id"]),
                    HeureDebut = row["HeureDebut"] != DBNull.Value ? TimeOnly.FromTimeSpan((TimeSpan)row["HeureDebut"]).ToString("HH:mm") : null,
                    HeureFin = row["HeureFin"] != DBNull.Value ? TimeOnly.FromTimeSpan((TimeSpan)row["HeureFin"]).ToString("HH:mm") : null,
                    Raison = row["Raison"]?.ToString() ?? "Indisponibilité",
                    EnseignantNom = row["EnseignantNom"]?.ToString() ?? "—"
                });
            }

            return result;
        }

        // ─── MISE À JOUR DU STATUT (persistance historique uniquement) ──────
        public void UpdateSalleStatus(int salleId, DateTime date)
        {
            try
            {
                var currentSalle = GetById(salleId);
                if (currentSalle == null) return;
                if (currentSalle.Statut == "maintenance") return;

                UpdateStatus(salleId, currentSalle.Statut);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"⚠️ Erreur lors de la mise à jour du statut: {ex.Message}");
            }
        }

        public void UpdateAllSallesStatus(DateTime date)
        {
            try
            {
                var salles = GetAll();
                foreach (var salle in salles)
                {
                    UpdateSalleStatus(salle.Id, date);
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"⚠️ Erreur lors de la mise à jour des statuts: {ex.Message}");
            }
        }

        public int GetCoursCountForSalle(int salleId, DateTime date)
        {
            int jourSemaine = GetJourSemaine(date);

            string query = @"
                SELECT COUNT(*) 
                FROM EmploiDuTemps e
                WHERE e.SalleId = @SalleId 
                    AND e.JourDeLaSemaine = @JourSemaine
                    AND e.DateDebut <= @Date
                    AND (e.DateFin IS NULL OR e.DateFin >= @Date)";

            var parameters = new[]
            {
                new SqlParameter("@SalleId", salleId),
                new SqlParameter("@Date", date.Date),
                new SqlParameter("@JourSemaine", jourSemaine)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        public int Add(Salle salle)
        {
            string query = @"
                INSERT INTO Salles (Nom, Statut, CreatedAt, UpdatedAt) 
                VALUES (@Nom, @Statut, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Nom", salle.Nom),
                new SqlParameter("@Statut", string.IsNullOrEmpty(salle.Statut) ? "disponible" : salle.Statut)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        public int Update(Salle salle)
        {
            string query = @"
                UPDATE Salles 
                SET Nom = @Nom,
                    Statut = @Statut,
                    UpdatedAt = GETDATE() 
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", salle.Id),
                new SqlParameter("@Nom", salle.Nom),
                new SqlParameter("@Statut", salle.Statut ?? "disponible")
            };

            return ExecuteNonQuery(query, parameters);
        }

        public int UpdateStatus(int id, string statut)
        {
            string query = @"
                UPDATE Salles 
                SET Statut = @Statut,
                    UpdatedAt = GETDATE() 
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@Statut", statut)
            };

            return ExecuteNonQuery(query, parameters);
        }

        public int Delete(int id)
        {
            string query = "DELETE FROM Salles WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        public bool NomExists(string nom, int? excludeId = null)
        {
            string query = @"SELECT COUNT(*) FROM Salles WHERE Nom = @Nom";
            var parameters = new List<SqlParameter> { new SqlParameter("@Nom", nom) };

            if (excludeId.HasValue)
            {
                query += " AND Id != @Id";
                parameters.Add(new SqlParameter("@Id", excludeId.Value));
            }

            int count = Convert.ToInt32(ExecuteScalar(query, parameters.ToArray()));
            return count > 0;
        }

        // ─── GET STATISTICS (calculé en mémoire) ─────────────────────────────
        public object GetStatistics()
        {
            var salles = GetAll();

            int total = salles.Count;
            int disponible = salles.Count(s => s.Statut == "disponible");
            int indisponible = salles.Count(s => s.Statut == "indisponible");
            int maintenance = salles.Count(s => s.Statut == "maintenance");

            return new
            {
                Total = total,
                Disponible = disponible,
                Indisponible = indisponible,
                Maintenance = maintenance
            };
        }

        private Salle MapToSalle(DataRow row)
        {
            var salle = new Salle
            {
                Id = Convert.ToInt32(row["Id"]),
                Nom = row["Nom"]?.ToString() ?? "",
                Statut = row["Statut"]?.ToString() ?? "disponible"
            };

            if (row["CreatedAt"] != DBNull.Value)
                salle.CreatedAt = Convert.ToDateTime(row["CreatedAt"]);

            if (row["UpdatedAt"] != DBNull.Value)
                salle.UpdatedAt = Convert.ToDateTime(row["UpdatedAt"]);

            return salle;
        }
    }
}