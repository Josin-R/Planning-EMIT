using EMIT_API.Models.Database;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface ISalleRepository
    {
        List<Salle> GetAll();
        Salle? GetById(int id);
        int Add(Salle salle);
        int Update(Salle salle);
        int Delete(int id);
        bool NomExists(string nom, int? excludeId = null);
    }
}