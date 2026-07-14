using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class MatiereRepository : BaseRepository
    {
        public MatiereRepository(IConfiguration configuration) : base(configuration) { }

        // ============================================
        // GET ALL MATIERES
        // ============================================
        public List<Matiere> GetAll()
        {
            var matieres = new List<Matiere>();
            var query = @"
                SELECT m.Id, m.Nom, m.CreatedAt, m.UpdatedAt
                FROM Matieres m
                ORDER BY m.Nom";

            var dt = ExecuteQuery(query);
            foreach (DataRow row in dt.Rows)
            {
                matieres.Add(new Matiere
                {
                    Id = Convert.ToInt32(row["Id"]),
                    Nom = row["Nom"].ToString() ?? "",
                    CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : null,
                    UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : null
                });
            }
            return matieres;
        }

        // ============================================
        // GET MATIERES WITH ENSEIGNANTS NOMS
        // ============================================
        public List<MatiereWithEnseignantsDto> GetMatieresWithEnseignants()
        {
            var matieres = new List<MatiereWithEnseignantsDto>();
            var query = @"
                SELECT 
                    m.Id,
                    m.Nom,
                    STRING_AGG(CONCAT(ISNULL(e.Titre, ''), ' ', ISNULL(e.NomAppel, e.Prenom)), ', ') as EnseignantsNoms
                FROM Matieres m
                LEFT JOIN MatiereEnseignant me ON m.Id = me.MatiereId
                LEFT JOIN Enseignants e ON me.EnseignantId = e.Id
                GROUP BY m.Id, m.Nom
                ORDER BY m.Nom";

            var dt = ExecuteQuery(query);
            foreach (DataRow row in dt.Rows)
            {
                matieres.Add(new MatiereWithEnseignantsDto
                {
                    Id = Convert.ToInt32(row["Id"]),
                    Nom = row["Nom"].ToString() ?? "",
                    EnseignantsNoms = row["EnseignantsNoms"]?.ToString() ?? ""
                });
            }
            return matieres;
        }

        // ============================================
        // GET MATIERE BY ID
        // ============================================
        public Matiere? GetById(int id)
        {
            var query = @"
                SELECT Id, Nom, CreatedAt, UpdatedAt 
                FROM Matieres 
                WHERE Id = @Id";

            var parameters = new SqlParameter[] { new SqlParameter("@Id", id) };
            var dt = ExecuteQuery(query, parameters);

            if (dt.Rows.Count > 0)
            {
                var row = dt.Rows[0];
                return new Matiere
                {
                    Id = Convert.ToInt32(row["Id"]),
                    Nom = row["Nom"].ToString() ?? "",
                    CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : null,
                    UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : null
                };
            }
            return null;
        }

        // ============================================
        // GET MATIERE BY NOM
        // ============================================
        public Matiere? GetByNom(string nom)
        {
            var query = @"
                SELECT Id, Nom, CreatedAt, UpdatedAt 
                FROM Matieres 
                WHERE Nom = @Nom";

            var parameters = new SqlParameter[] { new SqlParameter("@Nom", nom) };
            var dt = ExecuteQuery(query, parameters);

            if (dt.Rows.Count > 0)
            {
                var row = dt.Rows[0];
                return new Matiere
                {
                    Id = Convert.ToInt32(row["Id"]),
                    Nom = row["Nom"].ToString() ?? "",
                    CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : null,
                    UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : null
                };
            }
            return null;
        }

        // ============================================
        // GET ENSEIGNANTS BY MATIERE
        // ============================================
        public List<MatiereEnseignantWithDetails> GetEnseignantsByMatiere(int matiereId)
        {
            var enseignants = new List<MatiereEnseignantWithDetails>();
            var query = @"
                SELECT 
                    me.Id as MatiereEnseignantId,
                    e.Id as EnseignantId,
                    e.Titre, 
                    e.Nom, 
                    e.Prenom, 
                    e.NomAppel, 
                    e.Email, 
                    e.Telephone,
                    CONCAT(ISNULL(e.Titre, ''), ' ', ISNULL(e.NomAppel, e.Prenom)) as TitreNomAppel
                FROM MatiereEnseignant me
                INNER JOIN Enseignants e ON me.EnseignantId = e.Id
                WHERE me.MatiereId = @MatiereId
                ORDER BY e.Nom, e.Prenom";

            var parameters = new SqlParameter[] { new SqlParameter("@MatiereId", matiereId) };
            var dt = ExecuteQuery(query, parameters);

            foreach (DataRow row in dt.Rows)
            {
                enseignants.Add(new MatiereEnseignantWithDetails
                {
                    Id = Convert.ToInt32(row["MatiereEnseignantId"]),
                    EnseignantId = Convert.ToInt32(row["EnseignantId"]),
                    Titre = row["Titre"]?.ToString(),
                    Nom = row["Nom"].ToString() ?? "",
                    Prenom = row["Prenom"].ToString() ?? "",
                    NomAppel = row["NomAppel"]?.ToString(),
                    Email = row["Email"]?.ToString(),
                    Telephone = row["Telephone"]?.ToString(),
                    TitreNomAppel = row["TitreNomAppel"]?.ToString()
                });
            }
            return enseignants;
        }

        // ============================================
        // GET ENSEIGNANTS BY MATIERE AND GROUPE (alias pour compatibilité)
        // ============================================
        public List<MatiereEnseignantWithDetails> GetEnseignantsByMatiereAndGroupe(int matiereId, int groupeId = 0)
        {
            // Ignorer le paramètre groupeId car la colonne GroupeId a été supprimée
            return GetEnseignantsByMatiere(matiereId);
        }

        // ============================================
        // CHECK IF NOM EXISTS
        // ============================================
        public bool NomExists(string nom, int? excludeId = null)
        {
            string query = @"SELECT COUNT(*) FROM Matieres WHERE Nom = @Nom";
            var parameters = new List<SqlParameter> { new SqlParameter("@Nom", nom) };

            if (excludeId.HasValue)
            {
                query += " AND Id != @Id";
                parameters.Add(new SqlParameter("@Id", excludeId.Value));
            }

            int count = Convert.ToInt32(ExecuteScalar(query, parameters.ToArray()));
            return count > 0;
        }

        // ============================================
        // ADD MATIERE
        // ============================================
        public int Add(Matiere matiere)
        {
            if (string.IsNullOrWhiteSpace(matiere.Nom))
            {
                throw new ArgumentException("Le nom de la matière est requis");
            }

            string query = @"
                INSERT INTO Matieres (Nom, CreatedAt, UpdatedAt) 
                VALUES (@Nom, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Nom", matiere.Nom.Trim())
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        // ============================================
        // UPDATE MATIERE
        // ============================================
        public int Update(Matiere matiere)
        {
            if (string.IsNullOrWhiteSpace(matiere.Nom))
            {
                throw new ArgumentException("Le nom de la matière est requis");
            }

            string query = @"
                UPDATE Matieres 
                SET Nom = @Nom,
                    UpdatedAt = GETDATE() 
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", matiere.Id),
                new SqlParameter("@Nom", matiere.Nom.Trim())
            };

            return ExecuteNonQuery(query, parameters);
        }

        // ============================================
        // DELETE MATIERE
        // ============================================
        public int Delete(int id)
        {
            // Vérifier si la matière est utilisée dans l'emploi du temps
            string checkQuery = "SELECT COUNT(*) FROM EmploiDuTemps WHERE MatiereId = @Id";
            var checkParam = new[] { new SqlParameter("@Id", id) };
            int count = Convert.ToInt32(ExecuteScalar(checkQuery, checkParam));

            if (count > 0)
            {
                return -1; // Matière utilisée, ne pas supprimer
            }

            string query = "DELETE FROM Matieres WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        // ============================================
        // GET STATISTICS
        // ============================================
        public object GetStatistics()
        {
            string query = @"
                SELECT 
                    COUNT(*) as Total,
                    COUNT(DISTINCT me.EnseignantId) as EnseignantsCount
                FROM Matieres m
                LEFT JOIN MatiereEnseignant me ON m.Id = me.MatiereId";

            var dt = ExecuteQuery(query);
            if (dt.Rows.Count > 0)
            {
                var row = dt.Rows[0];
                return new
                {
                    Total = Convert.ToInt32(row["Total"]),
                    EnseignantsCount = Convert.ToInt32(row["EnseignantsCount"])
                };
            }
            return new { Total = 0, EnseignantsCount = 0 };
        }

        // ============================================
        // GET MATIERES BY ENSEIGNANT
        // ============================================
        public List<Matiere> GetMatieresByEnseignant(int enseignantId)
        {
            var matieres = new List<Matiere>();
            var query = @"
                SELECT DISTINCT m.Id, m.Nom, m.CreatedAt, m.UpdatedAt
                FROM Matieres m
                INNER JOIN MatiereEnseignant me ON m.Id = me.MatiereId
                WHERE me.EnseignantId = @EnseignantId
                ORDER BY m.Nom";

            var parameters = new SqlParameter[] { new SqlParameter("@EnseignantId", enseignantId) };
            var dt = ExecuteQuery(query, parameters);
            foreach (DataRow row in dt.Rows)
            {
                matieres.Add(new Matiere
                {
                    Id = Convert.ToInt32(row["Id"]),
                    Nom = row["Nom"].ToString() ?? "",
                    CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : null,
                    UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : null
                });
            }
            return matieres;
        }

        // ============================================
        // CHECK IF ENSEIGNANT IS ASSIGNED TO MATIERE
        // ============================================

        // Ajoutez cette méthode dans MatiereRepository.cs
        public bool IsEnseignantAssigned(int matiereId, int enseignantId)
        {
            string query = @"
        SELECT COUNT(*) FROM MatiereEnseignant 
        WHERE MatiereId = @MatiereId AND EnseignantId = @EnseignantId";

            var parameters = new SqlParameter[]
            {
        new SqlParameter("@MatiereId", matiereId),
        new SqlParameter("@EnseignantId", enseignantId)
            };

            int count = Convert.ToInt32(ExecuteScalar(query, parameters));
            Console.WriteLine($"Vérification association: MatiereId={matiereId}, EnseignantId={enseignantId}, Count={count}");
            return count > 0;
        }

        // ============================================
        // ADD ENSEIGNANT TO MATIERE
        // ============================================
        public int AddEnseignantToMatiere(int matiereId, int enseignantId)
        {
            string query = @"
                INSERT INTO MatiereEnseignant (MatiereId, EnseignantId, CreatedAt, UpdatedAt) 
                VALUES (@MatiereId, @EnseignantId, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@MatiereId", matiereId),
                new SqlParameter("@EnseignantId", enseignantId)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        // ============================================
        // REMOVE ENSEIGNANT FROM MATIERE
        // ============================================
        public int RemoveEnseignantFromMatiere(int matiereEnseignantId)
        {
            string query = "DELETE FROM MatiereEnseignant WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", matiereEnseignantId) });
        }
    }
}