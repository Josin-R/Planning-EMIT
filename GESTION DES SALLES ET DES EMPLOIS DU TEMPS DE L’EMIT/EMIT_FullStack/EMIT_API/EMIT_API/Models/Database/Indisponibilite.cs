using System;

namespace EMIT_API.Models.Database
{
    public class Indisponibilite
    {
        public int Id { get; set; }
        public int EnseignantId { get; set; }
        public DateTime Jour { get; set; }
        public TimeSpan HeureDebut { get; set; }
        public TimeSpan HeureFin { get; set; }
        public string? Raison { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}