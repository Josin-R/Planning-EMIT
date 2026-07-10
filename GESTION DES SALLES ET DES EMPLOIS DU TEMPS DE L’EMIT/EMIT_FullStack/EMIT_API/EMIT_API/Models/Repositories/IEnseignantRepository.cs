using EMIT_API.Models.Database;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface IEnseignantRepository
    {
        List<Enseignant> GetAll();
        Enseignant? GetById(int id);
        Enseignant? GetByEmail(string email);
        int Add(Enseignant enseignant);
        int Update(Enseignant enseignant);
        int Delete(int id);
        bool EmailExists(string email, int? excludeId = null);
        object GetStatistics();
    }
}