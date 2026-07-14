// Models/Repositories/IGroupeRepository.cs
using EMIT_API.Models.Database;
using System.Collections.Generic;

namespace EMIT_API.Models.Repositories
{
    public interface IGroupeRepository
    {
        List<Groupe> GetAll();
        Groupe? GetById(int id);
        int Add(Groupe groupe);
        int Update(Groupe groupe);
        int Delete(int id);
        bool Exists(int id);
    }
}