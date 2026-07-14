using EMIT_API.Models.Database;
using System;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface IEmploiDuTempsRepository
    {
        List<EmploiDuTemps> GetAll();
        List<EmploiDuTemps> GetByDate(DateTime date);
        List<EmploiDuTemps> GetByGroupe(int groupeId, DateTime startDate, DateTime endDate);
        List<EmploiDuTemps> GetByEnseignant(int enseignantId, DateTime startDate, DateTime endDate);
        List<EmploiDuTemps> GetBySalle(int salleId, DateTime date);
        EmploiDuTemps? GetById(int id);
        int Add(EmploiDuTemps emploi);
        int Update(EmploiDuTemps emploi);
        int Delete(int id);
        bool CheckConflit(EmploiDuTemps emploi);
    }
}