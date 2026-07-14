using System;

namespace EMIT_API.Models.Database
{
    public class Matiere
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}