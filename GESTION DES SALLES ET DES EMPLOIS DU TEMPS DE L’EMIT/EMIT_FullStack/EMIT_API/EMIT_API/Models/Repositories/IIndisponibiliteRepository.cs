using EMIT_API.Models.Database;
using System;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface IIndisponibiliteRepository
    {
        List<Indisponibilite> GetAll();
        List<Indisponibilite> GetByEnseignant(int enseignantId, DateTime startDate, DateTime endDate);
        Indisponibilite? GetById(int id);
        int Add(Indisponibilite indispo);
        int AddForPeriod(int enseignantId, DateTime startDate, DateTime endDate, TimeSpan heureDebut, TimeSpan heureFin, string raison);
        int AddForMonth(int enseignantId, int mois, int annee, TimeSpan heureDebut, TimeSpan heureFin, string raison, bool exclureWeekend);
        int Update(Indisponibilite indispo);
        int Delete(int id);
        int DeleteForPeriod(int enseignantId, DateTime startDate, DateTime endDate);
    }
}