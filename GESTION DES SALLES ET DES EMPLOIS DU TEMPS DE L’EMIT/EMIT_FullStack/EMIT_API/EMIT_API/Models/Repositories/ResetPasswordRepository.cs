using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class ResetPasswordRepository : BaseRepository
    {
        public ResetPasswordRepository(IConfiguration configuration) : base(configuration) { }

        public int Add(string email, string token, string codeVerification, DateTime expiryDate)
        {
            string query = @"
                INSERT INTO ResetPassword (Email, Token, CodeVerification, ExpiryDate, Utilise, CreatedAt) 
                VALUES (@Email, @Token, @CodeVerification, @ExpiryDate, 0, GETDATE());
                SELECT SCOPE_IDENTITY();";

            return Convert.ToInt32(ExecuteScalar(query, new[]
            {
                new SqlParameter("@Email", email),
                new SqlParameter("@Token", token),
                new SqlParameter("@CodeVerification", codeVerification),
                new SqlParameter("@ExpiryDate", expiryDate)
            }));
        }

        public ResetPassword? GetValidRequestByCode(string email, string code)
        {
            var dt = ExecuteQuery(@"
                SELECT * FROM ResetPassword 
                WHERE Email = @Email AND CodeVerification = @Code AND Utilise = 0 AND ExpiryDate > GETDATE()",
                new[]
                {
                    new SqlParameter("@Email", email),
                    new SqlParameter("@Code", code)
                });

            if (dt.Rows.Count > 0)
            {
                var row = dt.Rows[0];
                return MapToResetPassword(row);
            }
            return null;
        }

        public void MarkAsUsed(int id)
        {
            ExecuteNonQuery("UPDATE ResetPassword SET Utilise = 1 WHERE Id = @Id", new[] { new SqlParameter("@Id", id) });
        }

        public void MarkAsUsedByEmail(string email)
        {
            ExecuteNonQuery("UPDATE ResetPassword SET Utilise = 1 WHERE Email = @Email AND Utilise = 0",
                new[] { new SqlParameter("@Email", email) });
        }

        public int GetRecentRequestsCount(string email, DateTime since)
        {
            var result = ExecuteScalar(@"
                SELECT COUNT(*) FROM ResetPassword 
                WHERE Email = @Email AND CreatedAt > @Since",
                new[]
                {
                    new SqlParameter("@Email", email),
                    new SqlParameter("@Since", since)
                });
            return result != null ? Convert.ToInt32(result) : 0;
        }

        private ResetPassword MapToResetPassword(DataRow row)
        {
            return new ResetPassword
            {
                Id = Convert.ToInt32(row["Id"]),
                Email = row["Email"].ToString() ?? "",
                Token = row["Token"].ToString() ?? "",
                CodeVerification = row["CodeVerification"]?.ToString(),
                ExpiryDate = Convert.ToDateTime(row["ExpiryDate"]),
                Utilise = Convert.ToBoolean(row["Utilise"]),
                CreatedAt = row["CreatedAt"] != DBNull.Value ? Convert.ToDateTime(row["CreatedAt"]) : null
            };
        }
    }
}