using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class DemandeCompteRepository : BaseRepository
    {
        public DemandeCompteRepository(IConfiguration configuration) : base(configuration) { }

        public int Add(DemandeCompte demande)   
        {
            string query = @"
                INSERT INTO DemandesComptes (EnseignantId, Email, MotDePasseHash, Statut, DateDemande) 
                VALUES (@EnseignantId, @Email, @MotDePasseHash, 'en_attente', GETDATE());
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@EnseignantId", demande.EnseignantId),
                new SqlParameter("@Email", demande.Email),
                new SqlParameter("@MotDePasseHash", demande.MotDePasseHash)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        public DemandeCompte? GetById(int id)
        {
            var dt = ExecuteQuery("SELECT * FROM DemandesComptes WHERE Id = @Id", new[] { new SqlParameter("@Id", id) });
            if (dt.Rows.Count > 0)
                return MapToDemande(dt.Rows[0]);
            return null;
        }

        public List<DemandeCompte> GetDemandesEnAttente()
        {
            var demandes = new List<DemandeCompte>();
            var dt = ExecuteQuery(@"
                SELECT d.*, e.Nom, e.Prenom, e.Titre, e.Telephone 
                FROM DemandesComptes d
                INNER JOIN Enseignants e ON d.EnseignantId = e.Id
                WHERE d.Statut = 'en_attente'
                ORDER BY d.DateDemande DESC");

            foreach (DataRow row in dt.Rows)
            {
                demandes.Add(MapToDemandeWithEnseignant(row));
            }
            return demandes;
        }

        public List<DemandeCompte> GetDemandesTraitees()
        {
            var demandes = new List<DemandeCompte>();
            var dt = ExecuteQuery(@"
                SELECT d.*, e.Nom, e.Prenom, e.Titre, e.Telephone 
                FROM DemandesComptes d
                INNER JOIN Enseignants e ON d.EnseignantId = e.Id
                WHERE d.Statut IN ('accepté', 'refusé')
                ORDER BY d.DateTraitement DESC");

            foreach (DataRow row in dt.Rows)
            {
                demandes.Add(MapToDemandeWithEnseignant(row));
            }
            return demandes;
        }

        public int UpdateStatut(int id, string statut, string? commentaire, int? traitePar)
        {
            string query = @"
                UPDATE DemandesComptes 
                SET Statut = @Statut, 
                    Commentaire = @Commentaire, 
                    TraitePar = @TraitePar, 
                    DateTraitement = GETDATE() 
                WHERE Id = @Id";

            return ExecuteNonQuery(query, new[]
            {
                new SqlParameter("@Id", id),
                new SqlParameter("@Statut", statut),
                new SqlParameter("@Commentaire", commentaire ?? (object)DBNull.Value),
                new SqlParameter("@TraitePar", traitePar ?? (object)DBNull.Value)
            });
        }

        public bool ExistsByEnseignantId(int enseignantId)
        {
            var result = ExecuteScalar("SELECT COUNT(*) FROM DemandesComptes WHERE EnseignantId = @EnseignantId",
                new[] { new SqlParameter("@EnseignantId", enseignantId) });
            return result != null && Convert.ToInt32(result) > 0;
        }

        public bool HasPendingDemande(string email)
        {
            var result = ExecuteScalar("SELECT COUNT(*) FROM DemandesComptes WHERE Email = @Email AND Statut = 'en_attente'",
                new[] { new SqlParameter("@Email", email) });
            return result != null && Convert.ToInt32(result) > 0;
        }

        private DemandeCompte MapToDemande(DataRow row)
        {
            return new DemandeCompte
            {
                Id = Convert.ToInt32(row["Id"]),
                EnseignantId = Convert.ToInt32(row["EnseignantId"]),
                Email = row["Email"].ToString() ?? "",
                MotDePasseHash = row["MotDePasseHash"].ToString() ?? "",
                Statut = row["Statut"]?.ToString(),
                DateDemande = row["DateDemande"] != DBNull.Value ? Convert.ToDateTime(row["DateDemande"]) : null,
                DateTraitement = row["DateTraitement"] != DBNull.Value ? Convert.ToDateTime(row["DateTraitement"]) : null,
                Commentaire = row["Commentaire"]?.ToString(),
                TraitePar = row["TraitePar"] != DBNull.Value ? Convert.ToInt32(row["TraitePar"]) : (int?)null
            };
        }

        private DemandeCompte MapToDemandeWithEnseignant(DataRow row)
        {
            var demande = MapToDemande(row);
            demande.Titre = row.Table.Columns.Contains("Titre") ? row["Titre"].ToString() : null;
            demande.Nom = row.Table.Columns.Contains("Nom") ? row["Nom"].ToString() : null;
            demande.Prenom = row.Table.Columns.Contains("Prenom") ? row["Prenom"].ToString() : null;
            demande.Telephone = row.Table.Columns.Contains("Telephone") ? row["Telephone"].ToString() : null;
            return demande;
        }
    }
}