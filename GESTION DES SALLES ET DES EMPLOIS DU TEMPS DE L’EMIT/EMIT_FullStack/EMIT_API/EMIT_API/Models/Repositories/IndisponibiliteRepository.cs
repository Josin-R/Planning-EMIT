using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class IndisponibiliteRepository : BaseRepository
    {
        public IndisponibiliteRepository(IConfiguration configuration) : base(configuration) { }

        public List<Indisponibilite> GetAll()
        {
            var indispos = new List<Indisponibilite>();
            var dt = ExecuteQuery(@"
                SELECT Id, EnseignantId, Jour, HeureDebut, HeureFin, Raison, CreatedAt, UpdatedAt 
                FROM Indisponibilites 
                ORDER BY Jour, HeureDebut");

            foreach (DataRow row in dt.Rows)
            {
                indispos.Add(MapToIndisponibilite(row));
            }
            return indispos;
        }

        public List<Indisponibilite> GetByEnseignant(int enseignantId, DateTime startDate, DateTime endDate)
        {
            var indispos = new List<Indisponibilite>();
            var dt = ExecuteQuery(@"
                SELECT Id, EnseignantId, Jour, HeureDebut, HeureFin, Raison, CreatedAt, UpdatedAt 
                FROM Indisponibilites 
                WHERE EnseignantId = @EnseignantId AND Jour BETWEEN @StartDate AND @EndDate
                ORDER BY Jour, HeureDebut",
                new[]
                {
                    new SqlParameter("@EnseignantId", enseignantId),
                    new SqlParameter("@StartDate", startDate),
                    new SqlParameter("@EndDate", endDate)
                });

            foreach (DataRow row in dt.Rows)
            {
                indispos.Add(MapToIndisponibilite(row));
            }
            return indispos;
        }

        // NOUVELLE MÉTHODE: GetByEnseignantAndDate (pour un jour spécifique)
        public List<Indisponibilite> GetByEnseignantAndDate(int enseignantId, DateTime date)
        {
            var indispos = new List<Indisponibilite>();
            var dt = ExecuteQuery(@"
                SELECT Id, EnseignantId, Jour, HeureDebut, HeureFin, Raison, CreatedAt, UpdatedAt 
                FROM Indisponibilites 
                WHERE EnseignantId = @EnseignantId AND CAST(Jour AS DATE) = @Date
                ORDER BY HeureDebut",
                new[]
                {
                    new SqlParameter("@EnseignantId", enseignantId),
                    new SqlParameter("@Date", date.Date)
                });

            foreach (DataRow row in dt.Rows)
            {
                indispos.Add(MapToIndisponibilite(row));
            }
            return indispos;
        }

        // NOUVELLE MÉTHODE: GetByEnseignantAndDateRange (alias pour GetByEnseignant)
        public List<Indisponibilite> GetByEnseignantAndDateRange(int enseignantId, DateTime startDate, DateTime endDate)
        {
            return GetByEnseignant(enseignantId, startDate, endDate);
        }

        public Indisponibilite? GetById(int id)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, EnseignantId, Jour, HeureDebut, HeureFin, Raison, CreatedAt, UpdatedAt 
                FROM Indisponibilites 
                WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            if (dt.Rows.Count > 0)
            {
                return MapToIndisponibilite(dt.Rows[0]);
            }
            return null;
        }

        public int Add(Indisponibilite indispo)
        {
            string query = @"
                INSERT INTO Indisponibilites (EnseignantId, Jour, HeureDebut, HeureFin, Raison, CreatedAt, UpdatedAt) 
                VALUES (@EnseignantId, @Jour, @HeureDebut, @HeureFin, @Raison, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@EnseignantId", indispo.EnseignantId),
                new SqlParameter("@Jour", indispo.Jour),
                new SqlParameter("@HeureDebut", indispo.HeureDebut),
                new SqlParameter("@HeureFin", indispo.HeureFin),
                new SqlParameter("@Raison", string.IsNullOrEmpty(indispo.Raison) ? (object)DBNull.Value : indispo.Raison)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        public int AddForPeriod(int enseignantId, DateTime startDate, DateTime endDate, TimeSpan heureDebut, TimeSpan heureFin, string raison)
        {
            int count = 0;

            for (var date = startDate; date <= endDate; date = date.AddDays(1))
            {
                var indispo = new Indisponibilite
                {
                    EnseignantId = enseignantId,
                    Jour = date,
                    HeureDebut = heureDebut,
                    HeureFin = heureFin,
                    Raison = raison
                };

                int result = Add(indispo);
                if (result > 0) count++;
            }

            return count;
        }

        public int AddForMonth(int enseignantId, int mois, int annee, TimeSpan heureDebut, TimeSpan heureFin, string raison, bool exclureWeekend)
        {
            int count = 0;
            int daysInMonth = DateTime.DaysInMonth(annee, mois);

            for (int jour = 1; jour <= daysInMonth; jour++)
            {
                var date = new DateTime(annee, mois, jour);

                if (exclureWeekend && (date.DayOfWeek == DayOfWeek.Saturday || date.DayOfWeek == DayOfWeek.Sunday))
                {
                    continue;
                }

                var indispo = new Indisponibilite
                {
                    EnseignantId = enseignantId,
                    Jour = date,
                    HeureDebut = heureDebut,
                    HeureFin = heureFin,
                    Raison = raison
                };

                int result = Add(indispo);
                if (result > 0) count++;
            }

            return count;
        }

        public int Update(Indisponibilite indispo)
        {
            string query = @"
                UPDATE Indisponibilites 
                SET Jour = @Jour,
                    HeureDebut = @HeureDebut,
                    HeureFin = @HeureFin,
                    Raison = @Raison,
                    UpdatedAt = GETDATE() 
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", indispo.Id),
                new SqlParameter("@Jour", indispo.Jour),
                new SqlParameter("@HeureDebut", indispo.HeureDebut),
                new SqlParameter("@HeureFin", indispo.HeureFin),
                new SqlParameter("@Raison", string.IsNullOrEmpty(indispo.Raison) ? (object)DBNull.Value : indispo.Raison)
            };

            return ExecuteNonQuery(query, parameters);
        }

        public int Delete(int id)
        {
            string query = "DELETE FROM Indisponibilites WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        public int DeleteForPeriod(int enseignantId, DateTime startDate, DateTime endDate)
        {
            string query = @"
                DELETE FROM Indisponibilites 
                WHERE EnseignantId = @EnseignantId AND Jour BETWEEN @StartDate AND @EndDate";

            return ExecuteNonQuery(query, new[]
            {
                new SqlParameter("@EnseignantId", enseignantId),
                new SqlParameter("@StartDate", startDate),
                new SqlParameter("@EndDate", endDate)
            });
        }

        public bool CheckConflict(int enseignantId, DateTime jour, TimeSpan heureDebut, TimeSpan heureFin)
        {
            string query = @"
                SELECT COUNT(*) FROM Indisponibilites 
                WHERE EnseignantId = @EnseignantId 
                AND Jour = @Jour 
                AND ((HeureDebut < @HeureFin AND HeureFin > @HeureDebut))";

            var result = ExecuteScalar(query, new[]
            {
                new SqlParameter("@EnseignantId", enseignantId),
                new SqlParameter("@Jour", jour),
                new SqlParameter("@HeureDebut", heureDebut),
                new SqlParameter("@HeureFin", heureFin)
            });

            return result != null && Convert.ToInt32(result) > 0;
        }

        public object GetStatistics(int enseignantId)
        {
            string query = @"
                SELECT 
                    COUNT(*) as Total,
                    COUNT(DISTINCT Jour) as JoursCount,
                    SUM(DATEDIFF(HOUR, HeureDebut, HeureFin)) as TotalHours
                FROM Indisponibilites 
                WHERE EnseignantId = @EnseignantId";

            var dt = ExecuteQuery(query, new[] { new SqlParameter("@EnseignantId", enseignantId) });

            if (dt.Rows.Count > 0)
            {
                var row = dt.Rows[0];
                return new
                {
                    Total = Convert.ToInt32(row["Total"]),
                    JoursCount = Convert.ToInt32(row["JoursCount"]),
                    TotalHours = Convert.ToInt32(row["TotalHours"])
                };
            }

            return new { Total = 0, JoursCount = 0, TotalHours = 0 };
        }

        private Indisponibilite MapToIndisponibilite(DataRow row)
        {
            var indispo = new Indisponibilite
            {
                Id = Convert.ToInt32(row["Id"]),
                EnseignantId = Convert.ToInt32(row["EnseignantId"]),
                Jour = Convert.ToDateTime(row["Jour"]),
                HeureDebut = TimeSpan.Parse(row["HeureDebut"].ToString() ?? "00:00:00"),
                HeureFin = TimeSpan.Parse(row["HeureFin"].ToString() ?? "00:00:00"),
                Raison = row["Raison"]?.ToString() ?? string.Empty
            };

            if (row["CreatedAt"] != DBNull.Value)
                indispo.CreatedAt = Convert.ToDateTime(row["CreatedAt"]);

            if (row["UpdatedAt"] != DBNull.Value)
                indispo.UpdatedAt = Convert.ToDateTime(row["UpdatedAt"]);

            return indispo;
        }
    }
}