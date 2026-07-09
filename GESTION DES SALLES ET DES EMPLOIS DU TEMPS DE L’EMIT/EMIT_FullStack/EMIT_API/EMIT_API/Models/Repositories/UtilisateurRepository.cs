// Models/Repositories/UtilisateurRepository.cs
// Ajouter ces méthodes manquantes

using EMIT_API.Models.Database;
using EMIT_API.Utils;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class UtilisateurRepository : BaseRepository
    {
        public UtilisateurRepository(IConfiguration configuration) : base(configuration) { }

        // ─── GET ALL ──────────────────────────────────────────────────────────
        public List<Utilisateur> GetAll()
        {
            var utilisateurs = new List<Utilisateur>();
            var dt = ExecuteQuery(@"
                SELECT Id, Email, MotDePasse, Role, ReferenceId, Statut, 
                       TokenReset, TokenExpiry, CreatedAt, UpdatedAt,
                       Nom, Prenom, Adresse, Telephone
                FROM Utilisateurs 
                ORDER BY Id");

            foreach (DataRow row in dt.Rows)
            {
                utilisateurs.Add(MapToUtilisateur(row));
            }
            return utilisateurs;
        }

        // ─── GET BY ID ──────────────────────────────────────────────────────
        public Utilisateur? GetById(int id)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, Email, MotDePasse, Role, ReferenceId, Statut, 
                       TokenReset, TokenExpiry, CreatedAt, UpdatedAt,
                       Nom, Prenom, Adresse, Telephone
                FROM Utilisateurs 
                WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            if (dt.Rows.Count > 0)
            {
                return MapToUtilisateur(dt.Rows[0]);
            }
            return null;
        }

        // ─── GET BY EMAIL ──────────────────────────────────────────────────
        public Utilisateur? GetByEmail(string email)
        {
            if (string.IsNullOrEmpty(email))
                return null;

            var dt = ExecuteQuery(@"
                SELECT Id, Email, MotDePasse, Role, ReferenceId, Statut, 
                       TokenReset, TokenExpiry, CreatedAt, UpdatedAt,
                       Nom, Prenom, Adresse, Telephone
                FROM Utilisateurs 
                WHERE Email = @Email",
                new[] { new SqlParameter("@Email", email) });

            if (dt.Rows.Count > 0)
            {
                return MapToUtilisateur(dt.Rows[0]);
            }
            return null;
        }

        // ─── EMAIL EXISTS ──────────────────────────────────────────────────
        public bool EmailExists(string email, int? excludeId = null)
        {
            if (string.IsNullOrEmpty(email))
                return false;

            string query = @"SELECT COUNT(*) FROM Utilisateurs WHERE Email = @Email";
            var parameters = new List<SqlParameter> { new SqlParameter("@Email", email) };

            if (excludeId.HasValue)
            {
                query += " AND Id != @Id";
                parameters.Add(new SqlParameter("@Id", excludeId.Value));
            }

            var result = ExecuteScalar(query, parameters.ToArray());
            return result != null && Convert.ToInt32(result) > 0;
        }

        // ─── ADD ────────────────────────────────────────────────────────────
        public int Add(Utilisateur utilisateur)
        {
            string query = @"
                INSERT INTO Utilisateurs 
                    (Email, MotDePasse, Role, ReferenceId, Statut, 
                     TokenReset, TokenExpiry, 
                     Nom, Prenom, Adresse, Telephone,
                     CreatedAt, UpdatedAt) 
                VALUES 
                    (@Email, @MotDePasse, @Role, @ReferenceId, @Statut, 
                     @TokenReset, @TokenExpiry,
                     @Nom, @Prenom, @Adresse, @Telephone,
                     GETDATE(), GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Email", string.IsNullOrEmpty(utilisateur.Email) ? (object)DBNull.Value : utilisateur.Email),
                new SqlParameter("@MotDePasse", string.IsNullOrEmpty(utilisateur.MotDePasse) ? (object)DBNull.Value : utilisateur.MotDePasse),
                new SqlParameter("@Role", string.IsNullOrEmpty(utilisateur.Role) ? (object)DBNull.Value : utilisateur.Role),
                new SqlParameter("@ReferenceId", utilisateur.ReferenceId.HasValue ? (object)utilisateur.ReferenceId.Value : DBNull.Value),
                new SqlParameter("@Statut", string.IsNullOrEmpty(utilisateur.Statut) ? "actif" : utilisateur.Statut),
                new SqlParameter("@TokenReset", string.IsNullOrEmpty(utilisateur.TokenReset) ? (object)DBNull.Value : utilisateur.TokenReset),
                new SqlParameter("@TokenExpiry", utilisateur.TokenExpiry.HasValue ? (object)utilisateur.TokenExpiry.Value : DBNull.Value),
                new SqlParameter("@Nom", string.IsNullOrEmpty(utilisateur.Nom) ? (object)DBNull.Value : utilisateur.Nom),
                new SqlParameter("@Prenom", string.IsNullOrEmpty(utilisateur.Prenom) ? (object)DBNull.Value : utilisateur.Prenom),
                new SqlParameter("@Adresse", string.IsNullOrEmpty(utilisateur.Adresse) ? (object)DBNull.Value : utilisateur.Adresse),
                new SqlParameter("@Telephone", string.IsNullOrEmpty(utilisateur.Telephone) ? (object)DBNull.Value : utilisateur.Telephone)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        // ─── UPDATE ─────────────────────────────────────────────────────────
        public int Update(Utilisateur utilisateur)
        {
            string query = @"
                UPDATE Utilisateurs 
                SET Email = @Email,
                    Role = @Role,
                    ReferenceId = @ReferenceId,
                    Statut = @Statut,
                    Nom = @Nom,
                    Prenom = @Prenom,
                    Adresse = @Adresse,
                    Telephone = @Telephone,
                    UpdatedAt = GETDATE()
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", utilisateur.Id),
                new SqlParameter("@Email", string.IsNullOrEmpty(utilisateur.Email) ? (object)DBNull.Value : utilisateur.Email),
                new SqlParameter("@Role", string.IsNullOrEmpty(utilisateur.Role) ? (object)DBNull.Value : utilisateur.Role),
                new SqlParameter("@ReferenceId", utilisateur.ReferenceId.HasValue ? (object)utilisateur.ReferenceId.Value : DBNull.Value),
                new SqlParameter("@Statut", string.IsNullOrEmpty(utilisateur.Statut) ? "actif" : utilisateur.Statut),
                new SqlParameter("@Nom", string.IsNullOrEmpty(utilisateur.Nom) ? (object)DBNull.Value : utilisateur.Nom),
                new SqlParameter("@Prenom", string.IsNullOrEmpty(utilisateur.Prenom) ? (object)DBNull.Value : utilisateur.Prenom),
                new SqlParameter("@Adresse", string.IsNullOrEmpty(utilisateur.Adresse) ? (object)DBNull.Value : utilisateur.Adresse),
                new SqlParameter("@Telephone", string.IsNullOrEmpty(utilisateur.Telephone) ? (object)DBNull.Value : utilisateur.Telephone)
            };

            return ExecuteNonQuery(query, parameters);
        }

        // ─── UPDATE PASSWORD ──────────────────────────────────────────────
        public int UpdatePassword(int id, string newPassword)
        {
            if (string.IsNullOrEmpty(newPassword))
                return 0;

            string query = @"
                UPDATE Utilisateurs 
                SET MotDePasse = @MotDePasse,
                    UpdatedAt = GETDATE()
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@MotDePasse", newPassword)
            };

            return ExecuteNonQuery(query, parameters);
        }

        // ─── UPDATE TOKEN RESET ────────────────────────────────────────────
        public int UpdateTokenReset(int id, string token, DateTime expiry)
        {
            if (string.IsNullOrEmpty(token))
                return 0;

            string query = @"
                UPDATE Utilisateurs 
                SET TokenReset = @TokenReset,
                    TokenExpiry = @TokenExpiry,
                    UpdatedAt = GETDATE()
                WHERE Id = @Id";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@TokenReset", token),
                new SqlParameter("@TokenExpiry", expiry)
            };

            return ExecuteNonQuery(query, parameters);
        }

        // ─── CLEAR TOKEN RESET ─────────────────────────────────────────────
        public int ClearTokenReset(int id)
        {
            string query = @"
                UPDATE Utilisateurs 
                SET TokenReset = NULL,
                    TokenExpiry = NULL,
                    UpdatedAt = GETDATE()
                WHERE Id = @Id";

            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        // ─── DELETE ─────────────────────────────────────────────────────────
        public int Delete(int id)
        {
            string query = "DELETE FROM Utilisateurs WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        // ─── FIX ALL PASSWORDS ─────────────────────────────────────────────
        public int FixAllPasswords()
        {
            var utilisateurs = GetAll();
            int count = 0;

            foreach (var user in utilisateurs)
            {
                // Si le mot de passe n'est pas un hash (pas en base64 ou trop court)
                if (user.MotDePasse != null && !user.MotDePasse.Contains('=') && user.MotDePasse.Length < 50)
                {
                    string hashedPassword = PasswordHelper.HashPassword(user.MotDePasse);
                    int result = UpdatePassword(user.Id, hashedPassword);
                    if (result > 0) count++;
                    Console.WriteLine($"Correction du mot de passe pour {user.Email}");
                }
            }

            return count;
        }

        // ─── PRIVATE MAP METHOD ─────────────────────────────────────────────
        private Utilisateur MapToUtilisateur(DataRow row)
        {
            return new Utilisateur
            {
                Id = Convert.ToInt32(row["Id"]),
                Email = row["Email"]?.ToString() ?? string.Empty,
                MotDePasse = row["MotDePasse"]?.ToString() ?? string.Empty,
                Role = row["Role"]?.ToString() ?? "etudiant",
                ReferenceId = row["ReferenceId"] != DBNull.Value ? Convert.ToInt32(row["ReferenceId"]) : (int?)null,
                Statut = row["Statut"]?.ToString() ?? "en_attente",
                TokenReset = row["TokenReset"]?.ToString(),
                TokenExpiry = row["TokenExpiry"] != DBNull.Value ? Convert.ToDateTime(row["TokenExpiry"]) : (DateTime?)null,
                CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : DateTime.Now,
                UpdatedAt = row["UpdatedAt"] != DBNull.Value ? Convert.ToDateTime(row["UpdatedAt"]) : (DateTime?)null,
                Nom = row["Nom"]?.ToString(),
                Prenom = row["Prenom"]?.ToString(),
                Adresse = row["Adresse"]?.ToString(),
                Telephone = row["Telephone"]?.ToString()
            };
        }
    }
}