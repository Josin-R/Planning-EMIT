// Models/Repositories/GroupeRepository.cs
using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class GroupeRepository : BaseRepository, IGroupeRepository
    {
        public GroupeRepository(IConfiguration configuration) : base(configuration) { }

        public List<Groupe> GetAll()
        {
            var groupes = new List<Groupe>();
            var dt = ExecuteQuery(@"
                SELECT Id, Niveau, Parcours, Filiere, Effectif, SignificationParcours, CreatedAt, UpdatedAt 
                FROM Groupes 
                ORDER BY Filiere, 
                         CASE Niveau 
                            WHEN 'L1' THEN 1 
                            WHEN 'L2' THEN 2 
                            WHEN 'L3' THEN 3 
                            WHEN 'M1' THEN 4 
                            WHEN 'M2' THEN 5 
                            ELSE 6 
                         END,
                         Parcours");

            foreach (DataRow row in dt.Rows)
            {
                groupes.Add(MapToGroupe(row));
            }
            return groupes;
        }

        public Groupe? GetById(int id)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, Niveau, Parcours, Filiere, Effectif, SignificationParcours, CreatedAt, UpdatedAt 
                FROM Groupes 
                WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            if (dt.Rows.Count > 0)
            {
                return MapToGroupe(dt.Rows[0]);
            }
            return null;
        }

        public bool Exists(int id)
        {
            var result = ExecuteScalar("SELECT COUNT(*) FROM Groupes WHERE Id = @Id", new[] { new SqlParameter("@Id", id) });
            return result != null && Convert.ToInt32(result) > 0;
        }

        public int Add(Groupe groupe)
        {
            string query = @"
                INSERT INTO Groupes (Niveau, Parcours, Filiere, Effectif, SignificationParcours, CreatedAt, UpdatedAt) 
                VALUES (@Niveau, @Parcours, @Filiere, @Effectif, @SignificationParcours, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Niveau", string.IsNullOrEmpty(groupe.Niveau) ? (object)DBNull.Value : groupe.Niveau),
                new SqlParameter("@Parcours", string.IsNullOrEmpty(groupe.Parcours) ? (object)DBNull.Value : groupe.Parcours),
                new SqlParameter("@Filiere", string.IsNullOrEmpty(groupe.Filiere) ? (object)DBNull.Value : groupe.Filiere),
                new SqlParameter("@Effectif", groupe.Effectif.HasValue ? (object)groupe.Effectif.Value : DBNull.Value),
                new SqlParameter("@SignificationParcours", string.IsNullOrEmpty(groupe.SignificationParcours) ? (object)DBNull.Value : groupe.SignificationParcours)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        public int Update(Groupe groupe)
        {
            string query = @"
                UPDATE Groupes 
                SET Niveau = @Niveau,
                    Parcours = @Parcours,
                    Filiere = @Filiere,
                    Effectif = @Effectif,
                    SignificationParcours = @SignificationParcours,
                    UpdatedAt = GETDATE() 
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", groupe.Id),
                new SqlParameter("@Niveau", string.IsNullOrEmpty(groupe.Niveau) ? (object)DBNull.Value : groupe.Niveau),
                new SqlParameter("@Parcours", string.IsNullOrEmpty(groupe.Parcours) ? (object)DBNull.Value : groupe.Parcours),
                new SqlParameter("@Filiere", string.IsNullOrEmpty(groupe.Filiere) ? (object)DBNull.Value : groupe.Filiere),
                new SqlParameter("@Effectif", groupe.Effectif.HasValue ? (object)groupe.Effectif.Value : DBNull.Value),
                new SqlParameter("@SignificationParcours", string.IsNullOrEmpty(groupe.SignificationParcours) ? (object)DBNull.Value : groupe.SignificationParcours)
            };

            return ExecuteNonQuery(query, parameters);
        }

        public int Delete(int id)
        {
            return ExecuteNonQuery("DELETE FROM Groupes WHERE Id = @Id", new[] { new SqlParameter("@Id", id) });
        }

        private Groupe MapToGroupe(DataRow row)
        {
            return new Groupe
            {
                Id = Convert.ToInt32(row["Id"]),
                Niveau = row["Niveau"]?.ToString() ?? string.Empty,
                Parcours = row["Parcours"]?.ToString() ?? string.Empty,
                Filiere = row["Filiere"]?.ToString() ?? string.Empty,
                Effectif = row["Effectif"] != DBNull.Value ? Convert.ToInt32(row["Effectif"]) : (int?)null,
                SignificationParcours = row["SignificationParcours"]?.ToString() ?? string.Empty,
                CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : DateTime.Now,
                UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : (DateTime?)null
            };
        }
    }
}