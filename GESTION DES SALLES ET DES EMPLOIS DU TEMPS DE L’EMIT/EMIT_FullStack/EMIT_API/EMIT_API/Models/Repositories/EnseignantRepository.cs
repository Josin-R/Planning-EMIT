using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class EnseignantRepository : BaseRepository
    {
        private readonly IConfiguration _configuration;

        public EnseignantRepository(IConfiguration configuration) : base(configuration)
        {
            _configuration = configuration;
        }

        public List<Enseignant> GetAll()
        {
            var enseignants = new List<Enseignant>();
            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Nom, Prenom, NomAppel, Email, Telephone, CreatedAt, UpdatedAt 
                FROM Enseignants 
                ORDER BY Nom, Prenom");

            foreach (DataRow row in dt.Rows)
            {
                enseignants.Add(MapToEnseignant(row));
            }
            return enseignants;
        }

        public Enseignant? GetById(int id)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Nom, Prenom, NomAppel, Email, Telephone, CreatedAt, UpdatedAt 
                FROM Enseignants 
                WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            if (dt.Rows.Count > 0)
            {
                return MapToEnseignant(dt.Rows[0]);
            }
            return null;
        }

        public Enseignant? GetByEmail(string email)
        {
            if (string.IsNullOrEmpty(email))
                return null;

            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Nom, Prenom, NomAppel, Email, Telephone, CreatedAt, UpdatedAt 
                FROM Enseignants 
                WHERE Email = @Email",
                new[] { new SqlParameter("@Email", email) });

            if (dt.Rows.Count > 0)
            {
                return MapToEnseignant(dt.Rows[0]);
            }
            return null;
        }

        // Récupérer un enseignant par l'ID utilisateur
        public Enseignant? GetByUtilisateurId(int utilisateurId)
        {
            try
            {
                // Récupérer l'email de l'utilisateur d'abord
                var utilisateurRepo = new UtilisateurRepository(_configuration);
                var utilisateur = utilisateurRepo.GetById(utilisateurId);

                if (utilisateur == null || string.IsNullOrEmpty(utilisateur.Email))
                {
                    Console.WriteLine($"Utilisateur non trouvé pour ID: {utilisateurId}");
                    return null;
                }

                // Chercher l'enseignant par email
                return GetByEmail(utilisateur.Email);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur GetByUtilisateurId: {ex.Message}");
                return null;
            }
        }

        // Méthode alternative pour debug
        public Enseignant? GetByNomComplet(string nom, string prenom)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Nom, Prenom, NomAppel, Email, Telephone, CreatedAt, UpdatedAt 
                FROM Enseignants 
                WHERE Nom = @Nom AND Prenom = @Prenom",
                new[]
                {
                    new SqlParameter("@Nom", nom),
                    new SqlParameter("@Prenom", prenom)
                });

            if (dt.Rows.Count > 0)
            {
                return MapToEnseignant(dt.Rows[0]);
            }
            return null;
        }

        public bool EmailExists(string email, int? excludeId = null)
        {
            string query = @"SELECT COUNT(*) FROM Enseignants WHERE Email = @Email";
            var parameters = new List<SqlParameter> { new SqlParameter("@Email", email) };

            if (excludeId.HasValue)
            {
                query += " AND Id != @Id";
                parameters.Add(new SqlParameter("@Id", excludeId.Value));
            }

            var result = ExecuteScalar(query, parameters.ToArray());
            return result != null && Convert.ToInt32(result) > 0;
        }

        public int Add(Enseignant enseignant)
        {
            string query = @"
                INSERT INTO Enseignants (Titre, Nom, Prenom, NomAppel, Email, Telephone, CreatedAt, UpdatedAt) 
                VALUES (@Titre, @Nom, @Prenom, @NomAppel, @Email, @Telephone, GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Titre", string.IsNullOrEmpty(enseignant.Titre) ? (object)DBNull.Value : enseignant.Titre ?? (object)DBNull.Value),
                new SqlParameter("@Nom", enseignant.Nom ?? (object)DBNull.Value),
                new SqlParameter("@Prenom", enseignant.Prenom ?? (object)DBNull.Value),
                new SqlParameter("@NomAppel", string.IsNullOrEmpty(enseignant.NomAppel) ? (object)DBNull.Value : enseignant.NomAppel ?? (object)DBNull.Value),
                new SqlParameter("@Email", string.IsNullOrEmpty(enseignant.Email) ? (object)DBNull.Value : enseignant.Email ?? (object)DBNull.Value),
                new SqlParameter("@Telephone", string.IsNullOrEmpty(enseignant.Telephone) ? (object)DBNull.Value : enseignant.Telephone ?? (object)DBNull.Value)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        public int Update(Enseignant enseignant)
        {
            string query = @"
                UPDATE Enseignants 
                SET Titre = @Titre,
                    Nom = @Nom, 
                    Prenom = @Prenom,
                    NomAppel = @NomAppel,
                    Email = @Email, 
                    Telephone = @Telephone,
                    UpdatedAt = GETDATE() 
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", enseignant.Id),
                new SqlParameter("@Titre", string.IsNullOrEmpty(enseignant.Titre) ? (object)DBNull.Value : enseignant.Titre ?? (object)DBNull.Value),
                new SqlParameter("@Nom", enseignant.Nom ?? (object)DBNull.Value),
                new SqlParameter("@Prenom", enseignant.Prenom ?? (object)DBNull.Value),
                new SqlParameter("@NomAppel", string.IsNullOrEmpty(enseignant.NomAppel) ? (object)DBNull.Value : enseignant.NomAppel ?? (object)DBNull.Value),
                new SqlParameter("@Email", string.IsNullOrEmpty(enseignant.Email) ? (object)DBNull.Value : enseignant.Email ?? (object)DBNull.Value),
                new SqlParameter("@Telephone", string.IsNullOrEmpty(enseignant.Telephone) ? (object)DBNull.Value : enseignant.Telephone ?? (object)DBNull.Value)
            };

            return ExecuteNonQuery(query, parameters);
        }

        public int Delete(int id)
        {
            string query = "DELETE FROM Enseignants WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        public Enseignant? GetByIdWithDetails(int id)
        {
            return GetById(id);
        }

        public object GetStatistics()
        {
            string query = @"
                SELECT 
                    COUNT(*) as Total,
                    COUNT(CASE WHEN Titre = 'Dr' THEN 1 END) as DoctorCount,
                    COUNT(CASE WHEN Titre = 'Pr' THEN 1 END) as ProfessorCount,
                    COUNT(CASE WHEN Titre = 'Mr' THEN 1 END) as MrCount,
                    COUNT(CASE WHEN Titre = 'Mme' THEN 1 END) as MmeCount,
                    COUNT(CASE WHEN Telephone IS NOT NULL THEN 1 END) as TelephoneCount
                FROM Enseignants";

            var dt = ExecuteQuery(query);
            if (dt.Rows.Count > 0)
            {
                var row = dt.Rows[0];
                return new
                {
                    Total = Convert.ToInt32(row["Total"]),
                    DoctorCount = Convert.ToInt32(row["DoctorCount"]),
                    ProfessorCount = Convert.ToInt32(row["ProfessorCount"]),
                    MrCount = Convert.ToInt32(row["MrCount"]),
                    MmeCount = Convert.ToInt32(row["MmeCount"]),
                    TelephoneCount = Convert.ToInt32(row["TelephoneCount"])
                };
            }
            return new { Total = 0, DoctorCount = 0, ProfessorCount = 0, MrCount = 0, MmeCount = 0, TelephoneCount = 0 };
        }

        // Méthode privée de mapping
        private Enseignant MapToEnseignant(DataRow row)
        {
            return new Enseignant
            {
                Id = Convert.ToInt32(row["Id"]),
                Titre = row["Titre"]?.ToString() ?? string.Empty,
                Nom = row["Nom"]?.ToString() ?? string.Empty,
                Prenom = row["Prenom"]?.ToString() ?? string.Empty,
                NomAppel = row["NomAppel"]?.ToString() ?? string.Empty,
                Email = row["Email"]?.ToString() ?? string.Empty,
                Telephone = row["Telephone"]?.ToString() ?? string.Empty,
                CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : DateTime.Now,
                UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : DateTime.Now
            };
        }
    }
}