// Models/Database/Groupe.cs
using System;

namespace EMIT_API.Models.Database
{
    public class Groupe
    {
        public int Id { get; set; }
        public string? Niveau { get; set; }
        public string? Parcours { get; set; }
        public string? Filiere { get; set; }
        public int? Effectif { get; set; }
        public string? SignificationParcours { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}