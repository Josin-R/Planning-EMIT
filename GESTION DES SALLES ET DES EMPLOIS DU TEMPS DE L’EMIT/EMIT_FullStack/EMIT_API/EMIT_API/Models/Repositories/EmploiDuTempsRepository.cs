// EMIT_API/Models/Repositories/EmploiDuTempsRepository.cs
using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class EmploiDuTempsRepository : BaseRepository
    {
        // ─── CONSTRUCTEUR ──────────────────────────────────────────────────
        public EmploiDuTempsRepository(IConfiguration configuration) : base(configuration)
        {
        }

        // ─── MÉTHODE POUR OBTENIR LE REPOSITORY SALLE ──────────────────
        private SalleRepository GetSalleRepo()
        {
            return new SalleRepository(_configuration);
        }

        private const string BASE_SELECT = @"
            SELECT e.Id, e.DateDebut, e.DateFin, e.JourDeLaSemaine,
                   e.HeureDebut, e.HeureFin,
                   e.MatiereId, e.SalleId, e.GroupeId, e.EnseignantId,
                   e.TypeCours, e.Session, e.EstPrioritaire, e.TypeIntervenant,
                   m.Nom AS MatiereNom,
                   s.Nom AS SalleNom,
                   CONCAT(g.Filiere, ' - ', g.Niveau, ' - ', g.Parcours) AS GroupeNom,
                   CONCAT(ens.Titre, ' ', ens.NomAppel) AS EnseignantNom
            FROM EmploiDuTemps e
            INNER JOIN Matieres m ON e.MatiereId = m.Id
            INNER JOIN Salles s ON e.SalleId = s.Id
            INNER JOIN Groupes g ON e.GroupeId = g.Id
            INNER JOIN Enseignants ens ON e.EnseignantId = ens.Id";

        // ─── GET ALL ──────────────────────────────────────────────────────────────
        public List<EmploiDuTemps> GetAll()
        {
            var emplois = new List<EmploiDuTemps>();
            string query = BASE_SELECT + @"
                ORDER BY e.DateDebut, e.JourDeLaSemaine, e.HeureDebut";

            DataTable dt = ExecuteQuery(query);
            foreach (DataRow row in dt.Rows)
            {
                emplois.Add(MapToEmploiDuTemps(row));
            }
            return emplois;
        }

        // ─── GET ACTIFS ──────────────────────────────────────────────────────────
        public List<EmploiDuTemps> GetActifs()
        {
            var emplois = new List<EmploiDuTemps>();
            string query = BASE_SELECT + @"
                WHERE e.DateDebut <= GETDATE()
                  AND (e.DateFin IS NULL OR e.DateFin >= GETDATE())
                ORDER BY e.JourDeLaSemaine, e.HeureDebut";
            DataTable dt = ExecuteQuery(query);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── GET BY DATE RANGE ──────────────────────────────────────────────────
        public List<EmploiDuTemps> GetByDateRange(DateTime startDate, DateTime endDate)
        {
            var emplois = new List<EmploiDuTemps>();
            string query = BASE_SELECT + @"
                WHERE e.DateDebut <= @EndDate
                  AND (e.DateFin IS NULL OR e.DateFin >= @StartDate)
                ORDER BY e.JourDeLaSemaine, e.HeureDebut";

            SqlParameter[] parameters = new SqlParameter[]
            {
                new SqlParameter("@StartDate", startDate.Date),
                new SqlParameter("@EndDate", endDate.Date)
            };

            DataTable dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── GET BY DATE ─────────────────────────────────────────────────────────
        public List<EmploiDuTemps> GetByDate(DateTime date)
        {
            var emplois = new List<EmploiDuTemps>();

            int jourSemaine = GetJourSemaine(date);
            if (jourSemaine == 0) return emplois;

            string query = BASE_SELECT + @"
                WHERE e.JourDeLaSemaine = @JourSemaine
                  AND e.DateDebut <= @Date
                  AND (e.DateFin IS NULL OR e.DateFin >= @Date)
                ORDER BY e.HeureDebut";

            SqlParameter[] parameters = new SqlParameter[]
            {
                new SqlParameter("@Date", date.Date),
                new SqlParameter("@JourSemaine", jourSemaine)
            };

            DataTable dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── GET BY GROUPE ──────────────────────────────────────────────────────
        public List<EmploiDuTemps> GetByGroupe(int groupeId, DateTime startDate, DateTime endDate)
        {
            var emplois = new List<EmploiDuTemps>();
            string query = BASE_SELECT + @"
                WHERE e.GroupeId = @GroupeId
                  AND e.DateDebut <= @EndDate
                  AND (e.DateFin IS NULL OR e.DateFin >= @StartDate)
                ORDER BY e.JourDeLaSemaine, e.HeureDebut";

            SqlParameter[] parameters = new SqlParameter[]
            {
                new SqlParameter("@GroupeId", groupeId),
                new SqlParameter("@StartDate", startDate.Date),
                new SqlParameter("@EndDate", endDate.Date)
            };

            DataTable dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── GET BY ENSEIGNANT ──────────────────────────────────────────────────
        public List<EmploiDuTemps> GetByEnseignant(int enseignantId, DateTime startDate, DateTime endDate)
        {
            var emplois = new List<EmploiDuTemps>();
            string query = BASE_SELECT + @"
                WHERE e.EnseignantId = @EnseignantId
                  AND e.DateDebut <= @EndDate
                  AND (e.DateFin IS NULL OR e.DateFin >= @StartDate)
                ORDER BY e.JourDeLaSemaine, e.HeureDebut";

            SqlParameter[] parameters = new SqlParameter[]
            {
                new SqlParameter("@EnseignantId", enseignantId),
                new SqlParameter("@StartDate", startDate.Date),
                new SqlParameter("@EndDate", endDate.Date)
            };

            DataTable dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── GET BY SALLE AND DATE ─────────────────────────────────────────────
        public List<EmploiDuTemps> GetBySalleAndDate(int salleId, DateTime date)
        {
            var emplois = new List<EmploiDuTemps>();
            int jourSemaine = GetJourSemaine(date);
            if (jourSemaine == 0) return emplois;

            string query = BASE_SELECT + @"
                WHERE e.SalleId = @SalleId
                  AND e.JourDeLaSemaine = @JourSemaine
                  AND e.DateDebut <= @Date
                  AND (e.DateFin IS NULL OR e.DateFin >= @Date)
                ORDER BY e.HeureDebut";

            SqlParameter[] parameters = new SqlParameter[]
            {
                new SqlParameter("@SalleId", salleId),
                new SqlParameter("@Date", date.Date),
                new SqlParameter("@JourSemaine", jourSemaine)
            };

            DataTable dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── GET BY ID ──────────────────────────────────────────────────────────
        public EmploiDuTemps? GetById(int id)
        {
            string query = BASE_SELECT + " WHERE e.Id = @Id";
            SqlParameter[] parameters = new SqlParameter[] { new SqlParameter("@Id", id) };
            DataTable dt = ExecuteQuery(query, parameters);

            if (dt.Rows.Count > 0)
                return MapToEmploiDuTemps(dt.Rows[0]);
            return null;
        }

        // ─── ADD ──────────────────────────────────────────────────────────────────
        public int Add(EmploiDuTemps emploi)
        {
            // S'assurer que la session a une valeur
            if (string.IsNullOrEmpty(emploi.Session))
            {
                emploi.Session = "Normale";
            }

            // S'assurer que le type de cours a une valeur
            if (string.IsNullOrEmpty(emploi.TypeCours))
            {
                emploi.TypeCours = "Cours";
            }

            // S'assurer que JourDeLaSemaine a une valeur
            if (emploi.JourDeLaSemaine == 0)
            {
                emploi.JourDeLaSemaine = GetJourSemaine(emploi.DateDebut);
            }

            string query = @"
                INSERT INTO EmploiDuTemps
                    (DateDebut, DateFin, JourDeLaSemaine, HeureDebut, HeureFin,
                     MatiereId, SalleId, GroupeId, EnseignantId, 
                     TypeCours, Session, EstPrioritaire, TypeIntervenant, Jour, CreatedAt, UpdatedAt)
                VALUES
                    (@DateDebut, @DateFin, @JourDeLaSemaine, @HeureDebut, @HeureFin,
                     @MatiereId, @SalleId, @GroupeId, @EnseignantId,
                     @TypeCours, @Session, @EstPrioritaire, @TypeIntervenant, @Jour, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@DateDebut", emploi.DateDebut.Date),
                new SqlParameter("@DateFin", emploi.DateFin.HasValue ? (object)emploi.DateFin.Value.Date : DBNull.Value),
                new SqlParameter("@JourDeLaSemaine", emploi.JourDeLaSemaine),
                new SqlParameter("@HeureDebut", emploi.HeureDebut),
                new SqlParameter("@HeureFin", emploi.HeureFin),
                new SqlParameter("@MatiereId", emploi.MatiereId),
                new SqlParameter("@SalleId", emploi.SalleId),
                new SqlParameter("@GroupeId", emploi.GroupeId),
                new SqlParameter("@EnseignantId", emploi.EnseignantId),
                new SqlParameter("@TypeCours", emploi.TypeCours),
                new SqlParameter("@Session", emploi.Session),
                new SqlParameter("@EstPrioritaire", emploi.EstPrioritaire),
                new SqlParameter("@TypeIntervenant", string.IsNullOrEmpty(emploi.TypeIntervenant) ? (object)DBNull.Value : emploi.TypeIntervenant),
                new SqlParameter("@Jour", emploi.DateDebut.Date)
            };

            try
            {
                var result = ExecuteScalar(query, parameters);
                int id = result != null ? Convert.ToInt32(result) : 0;

                // ─── MISE À JOUR AUTOMATIQUE DU STATUT DE LA SALLE ──────────
                if (id > 0)
                {
                    try
                    {
                        using (var salleRepo = GetSalleRepo())
                        {
                            var jourCour = emploi.DateDebut;
                            salleRepo.UpdateSalleStatus(emploi.SalleId, jourCour);
                            Console.WriteLine($"✅ Statut de la salle {emploi.SalleId} mis à jour après ajout");
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"⚠️ Erreur mise à jour statut après ajout: {ex.Message}");
                    }
                }

                return id;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur Add: {ex.Message}");
                Console.WriteLine($"Query: {query}");
                throw;
            }
        }

        // ─── AJOUT AVEC GESTION DE PRIORITÉ ──────────────────────────────────────
        public int AddAvecPriorite(EmploiDuTemps emploi)
        {
            int id = Add(emploi); // ta méthode Add existante, inchangée

            if (id > 0 && emploi.EstPrioritaire)
            {
                emploi.Id = id;
                GererConflitsPourCoursPrioritaire(emploi);
            }

            return id;
        }

        // ─── DÉTECTE ET GÈRE LES CONFLITS D'UN COURS PRIORITAIRE ─────────────────
        private void GererConflitsPourCoursPrioritaire(EmploiDuTemps coursPrioritaire)
        {
            var date = coursPrioritaire.DateDebut.Date;
            int jourSemaine = GetJourSemaine(date);

            // Cherche tous les cours normaux (non prioritaires) qui chevauchent
            // ce créneau : même salle OU même groupe OU même enseignant, ce jour-là
            string query = @"
                SELECT e.Id, e.TypeCours
                FROM EmploiDuTemps e
                WHERE e.Id != @CoursPrioritaireId
                    AND e.EstPrioritaire = 0
                    AND e.JourDeLaSemaine = @JourSemaine
                    AND e.DateDebut <= @Date
                    AND (e.DateFin IS NULL OR e.DateFin >= @Date)
                    AND (e.HeureDebut < @HeureFin AND e.HeureFin > @HeureDebut)
                    AND (e.SalleId = @SalleId OR e.GroupeId = @GroupeId OR e.EnseignantId = @EnseignantId)";

            var parameters = new[]
            {
                new SqlParameter("@CoursPrioritaireId", coursPrioritaire.Id),
                new SqlParameter("@JourSemaine", jourSemaine),
                new SqlParameter("@Date", date),
                new SqlParameter("@HeureDebut", coursPrioritaire.HeureDebut),
                new SqlParameter("@HeureFin", coursPrioritaire.HeureFin),
                new SqlParameter("@SalleId", coursPrioritaire.SalleId),
                new SqlParameter("@GroupeId", coursPrioritaire.GroupeId),
                new SqlParameter("@EnseignantId", coursPrioritaire.EnseignantId)
            };

            var dt = ExecuteQuery(query, parameters);

            foreach (DataRow row in dt.Rows)
            {
                int coursId = Convert.ToInt32(row["Id"]);
                string typeCours = row["TypeCours"]?.ToString() ?? "Cours";

                if (typeCours.Equals("Examen", StringComparison.OrdinalIgnoreCase))
                {
                    SignalerExamenAReprogrammer(coursId, coursPrioritaire.Id);
                }
                else
                {
                    CreerPeriodeExclusion(coursId, coursPrioritaire.Id, date, date);
                }
            }
        }

        private void CreerPeriodeExclusion(int emploiId, int coursPrioritaireId, DateTime debut, DateTime fin)
        {
            string query = @"
                INSERT INTO PeriodesExclusion (EmploiDuTempsId, CoursPrioritaireId, DateDebut, DateFin, CreatedAt)
                VALUES (@EmploiDuTempsId, @CoursPrioritaireId, @DateDebut, @DateFin, GETDATE())";

            var parameters = new[]
            {
                new SqlParameter("@EmploiDuTempsId", emploiId),
                new SqlParameter("@CoursPrioritaireId", coursPrioritaireId),
                new SqlParameter("@DateDebut", debut.Date),
                new SqlParameter("@DateFin", fin.Date)
            };

            ExecuteNonQuery(query, parameters);
            Console.WriteLine($"⏸️ Cours {emploiId} mis en pause du {debut:dd/MM/yyyy} au {fin:dd/MM/yyyy}");
        }

        private void SignalerExamenAReprogrammer(int examenId, int coursPrioritaireId)
        {
            // Évite les doublons si l'examen est déjà signalé et pas encore traité
            string checkQuery = @"
                SELECT COUNT(*) FROM ExamensAReprogrammer 
                WHERE ExamenId = @ExamenId AND Traite = 0";
            var existe = Convert.ToInt32(ExecuteScalar(checkQuery,
                new[] { new SqlParameter("@ExamenId", examenId) }));

            if (existe > 0) return;

            string query = @"
                INSERT INTO ExamensAReprogrammer (ExamenId, CoursPrioritaireId, Traite, CreatedAt)
                VALUES (@ExamenId, @CoursPrioritaireId, 0, GETDATE())";

            var parameters = new[]
            {
                new SqlParameter("@ExamenId", examenId),
                new SqlParameter("@CoursPrioritaireId", coursPrioritaireId)
            };

            ExecuteNonQuery(query, parameters);
            Console.WriteLine($"⚠️ Examen {examenId} signalé à reprogrammer (conflit avec cours prioritaire {coursPrioritaireId})");
        }

        // ─── LISTE DES EXAMENS À REPROGRAMMER (pour la scolarité) ───────────────
        public List<ExamenAReprogrammer> GetExamensAReprogrammer()
        {
            var result = new List<ExamenAReprogrammer>();

            string query = @"
                SELECT 
                    ar.Id, ar.ExamenId, ar.CoursPrioritaireId, ar.Traite, ar.CreatedAt,
                    m.Nom AS ExamenMatiereNom,
                    CONCAT(g.Filiere, ' - ', g.Niveau, ' - ', g.Parcours) AS ExamenGroupeNom,
                    e.DateDebut AS ExamenDateOriginale,
                    CONCAT(mp.Nom, ' (', ep.NomAppel, ')') AS CoursPrioritaireInfo
                FROM ExamensAReprogrammer ar
                INNER JOIN EmploiDuTemps e ON ar.ExamenId = e.Id
                INNER JOIN Matieres m ON e.MatiereId = m.Id
                INNER JOIN Groupes g ON e.GroupeId = g.Id
                INNER JOIN EmploiDuTemps ep2 ON ar.CoursPrioritaireId = ep2.Id
                INNER JOIN Matieres mp ON ep2.MatiereId = mp.Id
                INNER JOIN Enseignants ep ON ep2.EnseignantId = ep.Id
                WHERE ar.Traite = 0
                ORDER BY ar.CreatedAt DESC";

            var dt = ExecuteQuery(query);
            foreach (DataRow row in dt.Rows)
            {
                result.Add(new ExamenAReprogrammer
                {
                    Id = Convert.ToInt32(row["Id"]),
                    ExamenId = Convert.ToInt32(row["ExamenId"]),
                    CoursPrioritaireId = Convert.ToInt32(row["CoursPrioritaireId"]),
                    Traite = Convert.ToBoolean(row["Traite"]),
                    ExamenMatiereNom = row["ExamenMatiereNom"]?.ToString(),
                    ExamenGroupeNom = row["ExamenGroupeNom"]?.ToString(),
                    ExamenDateOriginale = Convert.ToDateTime(row["ExamenDateOriginale"]).ToString("dd/MM/yyyy"),
                    CoursPrioritaireInfo = row["CoursPrioritaireInfo"]?.ToString()
                });
            }
            return result;
        }

        // ─── MARQUER UN EXAMEN COMME TRAITÉ (après reprogrammation manuelle) ─────
        public int MarquerExamenTraite(int examenAReprogrammerId)
        {
            string query = "UPDATE ExamensAReprogrammer SET Traite = 1 WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", examenAReprogrammerId) });
        }

        // ─── PÉRIODES D'EXCLUSION POUR UNE LISTE DE COURS ────────────────────────
        // Renvoie, pour chaque Id de cours passé en paramètre, la liste des
        // périodes (début, fin) pendant lesquelles ce cours est mis en pause
        // à cause d'un conflit avec un cours prioritaire.
        public Dictionary<int, List<(DateTime debut, DateTime fin)>> GetPeriodesExclusionPourCours(List<int> emploiIds)
        {
            var result = new Dictionary<int, List<(DateTime debut, DateTime fin)>>();
            if (emploiIds == null || emploiIds.Count == 0) return result;

            // Construction dynamique de la clause IN avec des paramètres nommés
            var paramNames = new List<string>();
            var parameters = new List<SqlParameter>();
            for (int i = 0; i < emploiIds.Count; i++)
            {
                string paramName = $"@Id{i}";
                paramNames.Add(paramName);
                parameters.Add(new SqlParameter(paramName, emploiIds[i]));
            }

            string query = $@"
                SELECT EmploiDuTempsId, DateDebut, DateFin
                FROM PeriodesExclusion
                WHERE EmploiDuTempsId IN ({string.Join(",", paramNames)})
                ORDER BY DateDebut";

            DataTable dt = ExecuteQuery(query, parameters.ToArray());
            foreach (DataRow row in dt.Rows)
            {
                int emploiId = Convert.ToInt32(row["EmploiDuTempsId"]);
                DateTime debut = Convert.ToDateTime(row["DateDebut"]);
                DateTime fin = Convert.ToDateTime(row["DateFin"]);

                if (!result.ContainsKey(emploiId))
                {
                    result[emploiId] = new List<(DateTime debut, DateTime fin)>();
                }
                result[emploiId].Add((debut, fin));
            }

            return result;
        }

        // ─── GET EXAMENS ─────────────────────────────────────────────────────────
        public List<EmploiDuTemps> GetExamens()
        {
            var emplois = new List<EmploiDuTemps>();
            string query = @"
                SELECT e.Id, e.DateDebut, e.DateFin, e.JourDeLaSemaine,
                       e.HeureDebut, e.HeureFin,
                       e.MatiereId, e.SalleId, e.GroupeId, e.EnseignantId,
                       e.TypeCours, e.Session, e.EstPrioritaire, e.TypeIntervenant,
                       m.Nom AS MatiereNom,
                       s.Nom AS SalleNom,
                       CONCAT(g.Filiere, ' - ', g.Niveau, ' - ', g.Parcours) AS GroupeNom,
                       CONCAT(ens.Titre, ' ', ens.NomAppel) AS EnseignantNom
                FROM EmploiDuTemps e
                INNER JOIN Matieres m ON e.MatiereId = m.Id
                INNER JOIN Salles s ON e.SalleId = s.Id
                INNER JOIN Groupes g ON e.GroupeId = g.Id
                INNER JOIN Enseignants ens ON e.EnseignantId = ens.Id
                WHERE e.TypeCours = 'Examen'
                ORDER BY e.DateDebut, e.JourDeLaSemaine, e.HeureDebut";

            DataTable dt = ExecuteQuery(query);
            foreach (DataRow row in dt.Rows)
            {
                emplois.Add(MapToEmploiDuTemps(row));
            }
            return emplois;
        }

        // ─── UPDATE ───────────────────────────────────────────────────────────────
        public int Update(EmploiDuTemps emploi)
        {
            // Récupérer l'ancien emploi pour connaître l'ancienne salle
            var oldEmploi = GetById(emploi.Id);

            // S'assurer que JourDeLaSemaine a une valeur
            if (emploi.JourDeLaSemaine == 0)
            {
                emploi.JourDeLaSemaine = GetJourSemaine(emploi.DateDebut);
            }

            string query = @"
                UPDATE EmploiDuTemps
                SET DateDebut = @DateDebut,
                    DateFin = @DateFin,
                    JourDeLaSemaine = @JourDeLaSemaine,
                    HeureDebut = @HeureDebut,
                    HeureFin = @HeureFin,
                    MatiereId = @MatiereId,
                    SalleId = @SalleId,
                    GroupeId = @GroupeId,
                    EnseignantId = @EnseignantId,
                    TypeCours = @TypeCours,
                    Session = @Session,
                    EstPrioritaire = @EstPrioritaire,
                    TypeIntervenant = @TypeIntervenant,
                    Jour = @Jour,
                    UpdatedAt = GETDATE()
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", emploi.Id),
                new SqlParameter("@DateDebut", emploi.DateDebut.Date),
                new SqlParameter("@DateFin", emploi.DateFin.HasValue ? (object)emploi.DateFin.Value.Date : DBNull.Value),
                new SqlParameter("@JourDeLaSemaine", emploi.JourDeLaSemaine),
                new SqlParameter("@HeureDebut", emploi.HeureDebut),
                new SqlParameter("@HeureFin", emploi.HeureFin),
                new SqlParameter("@MatiereId", emploi.MatiereId),
                new SqlParameter("@SalleId", emploi.SalleId),
                new SqlParameter("@GroupeId", emploi.GroupeId),
                new SqlParameter("@EnseignantId", emploi.EnseignantId),
                new SqlParameter("@TypeCours", emploi.TypeCours ?? "Cours"),
                new SqlParameter("@Session", emploi.Session ?? "Normale"),
                new SqlParameter("@EstPrioritaire", emploi.EstPrioritaire),
                new SqlParameter("@TypeIntervenant", string.IsNullOrEmpty(emploi.TypeIntervenant) ? (object)DBNull.Value : emploi.TypeIntervenant),
                new SqlParameter("@Jour", emploi.DateDebut.Date)
            };

            var result = ExecuteNonQuery(query, parameters);

            // ─── MISE À JOUR DES STATUTS DES SALLES ──────────────────────────
            if (result > 0)
            {
                try
                {
                    using (var salleRepo = GetSalleRepo())
                    {
                        // Mettre à jour l'ancienne salle si elle existe et a changé
                        if (oldEmploi != null)
                        {
                            var ancienJour = oldEmploi.DateDebut;
                            salleRepo.UpdateSalleStatus(oldEmploi.SalleId, ancienJour);
                            Console.WriteLine($"✅ Statut de l'ancienne salle {oldEmploi.SalleId} mis à jour");
                        }

                        // Mettre à jour la nouvelle salle
                        var nouveauJour = emploi.DateDebut;
                        salleRepo.UpdateSalleStatus(emploi.SalleId, nouveauJour);
                        Console.WriteLine($"✅ Statut de la nouvelle salle {emploi.SalleId} mis à jour");
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"⚠️ Erreur mise à jour statut: {ex.Message}");
                }
            }

            return result;
        }

        // ─── CLOTURER ─────────────────────────────────────────────────────────────
        public int Cloturer(int id, DateTime dateFin)
        {
            // Récupérer l'emploi avant clôture
            var emploi = GetById(id);

            string query = @"
                UPDATE EmploiDuTemps
                SET DateFin = @DateFin, UpdatedAt = GETDATE()
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@DateFin", dateFin.Date)
            };

            var result = ExecuteNonQuery(query, parameters);

            // ─── MISE À JOUR DU STATUT APRÈS CLÔTURE ──────────────────────────
            if (result > 0 && emploi != null)
            {
                try
                {
                    using (var salleRepo = GetSalleRepo())
                    {
                        var jour = emploi.DateDebut;
                        salleRepo.UpdateSalleStatus(emploi.SalleId, jour);
                        Console.WriteLine($"✅ Statut de la salle {emploi.SalleId} mis à jour après clôture");
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"⚠️ Erreur mise à jour statut après clôture: {ex.Message}");
                }
            }

            return result;
        }

        // ─── DELETE ───────────────────────────────────────────────────────────────
        public int Delete(int id)
        {
            // Récupérer l'emploi avant suppression
            var emploi = GetById(id);

            var result = ExecuteNonQuery(
                "DELETE FROM EmploiDuTemps WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            // ─── MISE À JOUR DU STATUT APRÈS SUPPRESSION ──────────────────────
            if (result > 0 && emploi != null)
            {
                try
                {
                    using (var salleRepo = GetSalleRepo())
                    {
                        var jour = emploi.DateDebut;
                        salleRepo.UpdateSalleStatus(emploi.SalleId, jour);
                        Console.WriteLine($"✅ Statut de la salle {emploi.SalleId} mis à jour après suppression");
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"⚠️ Erreur mise à jour statut après suppression: {ex.Message}");
                }
            }

            return result;
        }

        // ─── GET TOTAL COUNT ──────────────────────────────────────────────────────
        public int GetTotalCount()
        {
            var result = ExecuteScalar("SELECT COUNT(*) FROM EmploiDuTemps");
            return result != null ? Convert.ToInt32(result) : 0;
        }

        // ─── CHECK CONFLIT ────────────────────────────────────────────────────────
        public bool CheckConflit(EmploiDuTemps emploi)
        {
            string query = @"
                SELECT COUNT(*) FROM EmploiDuTemps
                WHERE Id != @Id
                  AND JourDeLaSemaine = @JourDeLaSemaine
                  AND (HeureDebut < @HeureFin AND HeureFin > @HeureDebut)
                  AND (SalleId = @SalleId OR GroupeId = @GroupeId OR EnseignantId = @EnseignantId)
                  AND DateDebut <= @DateFin_Check
                  AND (DateFin IS NULL OR DateFin >= @DateDebut)";

            DateTime datefinCheck = emploi.DateFin ?? new DateTime(2099, 12, 31);

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", emploi.Id),
                new SqlParameter("@JourDeLaSemaine", emploi.JourDeLaSemaine),
                new SqlParameter("@HeureDebut", emploi.HeureDebut),
                new SqlParameter("@HeureFin", emploi.HeureFin),
                new SqlParameter("@SalleId", emploi.SalleId),
                new SqlParameter("@GroupeId", emploi.GroupeId),
                new SqlParameter("@EnseignantId", emploi.EnseignantId),
                new SqlParameter("@DateDebut", emploi.DateDebut.Date),
                new SqlParameter("@DateFin_Check", datefinCheck.Date)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null && Convert.ToInt32(result) > 0;
        }

        // ─── GET COURS EN CONFLIT ──────────────────────────────────────────────
        public List<EmploiDuTemps> GetConflits(EmploiDuTemps emploi)
        {
            var emplois = new List<EmploiDuTemps>();
            DateTime datefinCheck = emploi.DateFin ?? new DateTime(2099, 12, 31);

            string query = BASE_SELECT + @"
                WHERE e.Id != @Id
                  AND e.JourDeLaSemaine = @JourDeLaSemaine
                  AND (e.HeureDebut < @HeureFin AND e.HeureFin > @HeureDebut)
                  AND (e.SalleId = @SalleId OR e.GroupeId = @GroupeId OR e.EnseignantId = @EnseignantId)
                  AND e.DateDebut <= @DateFin_Check
                  AND (e.DateFin IS NULL OR e.DateFin >= @DateDebut)";

            SqlParameter[] parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", emploi.Id),
                new SqlParameter("@JourDeLaSemaine", emploi.JourDeLaSemaine),
                new SqlParameter("@HeureDebut", emploi.HeureDebut),
                new SqlParameter("@HeureFin", emploi.HeureFin),
                new SqlParameter("@SalleId", emploi.SalleId),
                new SqlParameter("@GroupeId", emploi.GroupeId),
                new SqlParameter("@EnseignantId", emploi.EnseignantId),
                new SqlParameter("@DateDebut", emploi.DateDebut.Date),
                new SqlParameter("@DateFin_Check", datefinCheck.Date)
            };

            DataTable dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
                emplois.Add(MapToEmploiDuTemps(row));
            return emplois;
        }

        // ─── AJOUT D'UN COURS PRIORITAIRE SUR PLUSIEURS JOURS (semaine bloquée) ──
        public List<int> AddPrioritaireSemaine(EmploiDuTemps template, DateTime dateDebutSemaine, DateTime dateFinSemaine)
        {
            var idsCreated = new List<int>();

            for (var date = dateDebutSemaine.Date; date <= dateFinSemaine.Date; date = date.AddDays(1))
            {
                int jour = GetJourSemaine(date);
                // On ne bloque que les jours ouvrés (Lundi=1 à Vendredi=5),
                // pas le week-end, sauf si ton école a cours le samedi.
                if (jour < 1 || jour > 5) continue;

                var emploiJour = new EmploiDuTemps
                {
                    DateDebut = date,
                    DateFin = date,
                    JourDeLaSemaine = jour,
                    HeureDebut = template.HeureDebut,
                    HeureFin = template.HeureFin,
                    MatiereId = template.MatiereId,
                    SalleId = template.SalleId,
                    GroupeId = template.GroupeId,
                    EnseignantId = template.EnseignantId,
                    TypeCours = "Cours",
                    Session = "Normale",
                    EstPrioritaire = true,
                    TypeIntervenant = template.TypeIntervenant
                };

                int id = Add(emploiJour);
                if (id > 0)
                {
                    emploiJour.Id = id;
                    GererConflitsPourCoursPrioritaire(emploiJour);
                    idsCreated.Add(id);
                }
            }

            return idsCreated;
        }

        // ─── CHECK IF SALLE HAS COURS ──────────────────────────────────────────
        public bool HasCoursForSalle(int salleId, DateTime startDate)
        {
            string query = @"
                SELECT COUNT(*) FROM EmploiDuTemps 
                WHERE SalleId = @SalleId 
                    AND DateDebut <= @StartDate
                    AND (DateFin IS NULL OR DateFin >= @StartDate)";

            var parameters = new[]
            {
                new SqlParameter("@SalleId", salleId),
                new SqlParameter("@StartDate", startDate.Date)
            };

            int count = Convert.ToInt32(ExecuteScalar(query, parameters));
            return count > 0;
        }

        // ─── MAPPING ──────────────────────────────────────────────────────────────
        private EmploiDuTemps MapToEmploiDuTemps(DataRow row)
        {
            return new EmploiDuTemps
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
                EnseignantId = row["EnseignantId"] != DBNull.Value ? Convert.ToInt32(row["EnseignantId"]) : 0,
                TypeCours = row["TypeCours"]?.ToString() ?? "Cours",
                Session = row["Session"]?.ToString() ?? "Normale",
                EstPrioritaire = row.Table.Columns.Contains("EstPrioritaire") && row["EstPrioritaire"] != DBNull.Value
                    ? Convert.ToBoolean(row["EstPrioritaire"]) : false,
                TypeIntervenant = row.Table.Columns.Contains("TypeIntervenant") && row["TypeIntervenant"] != DBNull.Value
                    ? row["TypeIntervenant"].ToString() : null,
                MatiereNom = row["MatiereNom"]?.ToString() ?? string.Empty,
                SalleNom = row["SalleNom"]?.ToString() ?? string.Empty,
                GroupeNom = row["GroupeNom"]?.ToString() ?? string.Empty,
                EnseignantNom = row["EnseignantNom"]?.ToString() ?? "Non assigné"
            };
        }
    }
}