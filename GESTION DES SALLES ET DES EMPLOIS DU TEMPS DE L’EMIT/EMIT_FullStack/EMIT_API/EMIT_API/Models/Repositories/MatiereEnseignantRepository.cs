using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class MatiereEnseignantRepository : BaseRepository
    {
        public MatiereEnseignantRepository(IConfiguration configuration) : base(configuration) { }

        public int Add(int matiereId, int enseignantId)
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

        public int Delete(int id)
        {
            return ExecuteNonQuery("DELETE FROM MatiereEnseignant WHERE Id = @Id", new[] { new SqlParameter("@Id", id) });
        }

        public bool Exists(int matiereId, int enseignantId)
        {
            var result = ExecuteScalar(@"
                SELECT COUNT(*) FROM MatiereEnseignant 
                WHERE MatiereId = @MatiereId AND EnseignantId = @EnseignantId",
                new[]
                {
                    new SqlParameter("@MatiereId", matiereId),
                    new SqlParameter("@EnseignantId", enseignantId)
                });
            return result != null && Convert.ToInt32(result) > 0;
        }
    }
}