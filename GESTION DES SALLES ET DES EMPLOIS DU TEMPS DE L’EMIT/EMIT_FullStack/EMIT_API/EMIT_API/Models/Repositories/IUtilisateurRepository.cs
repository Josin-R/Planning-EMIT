using EMIT_API.Models.Database;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface IUtilisateurRepository
    {
        List<Utilisateur> GetAll();
        Utilisateur? GetById(int id);
        Utilisateur? GetByEmail(string email);
        bool EmailExists(string email, int? excludeId = null);
        int Add(Utilisateur utilisateur);
        int Update(Utilisateur utilisateur);
        int UpdatePassword(int id, string hashedPassword);
        int Delete(int id);
        int GetCountByRole(string role);
        List<Utilisateur> GetByRole(string role);
    }
}