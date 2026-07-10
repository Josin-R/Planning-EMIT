using System;

namespace EMIT_API.Models.Database
{
    public class MatiereEnseignant
    {
        public int Id { get; set; }
        public int MatiereId { get; set; }
        public int EnseignantId { get; set; }
        public int? GroupeId { get; set; }
        public string? Niveau { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}