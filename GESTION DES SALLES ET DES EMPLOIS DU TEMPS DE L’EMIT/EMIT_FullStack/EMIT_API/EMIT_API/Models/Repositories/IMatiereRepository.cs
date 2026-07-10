using EMIT_API.Models.Database;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface IMatiereRepository
    {
        List<Matiere> GetAll();
        Matiere? GetById(int id);
        int Add(Matiere matiere);
        int Update(Matiere matiere);
        int Delete(int id);
        bool CodeExists(string code, int? excludeId = null);
        List<Matiere> GetByEnseignant(int enseignantId);
    }
}