using System;

namespace EMIT_API.Models.Database
{
    public class Enseignant
    {
        public int Id { get; set; }
        public string? Titre { get; set; }
        public string Nom { get; set; } = "";
        public string Prenom { get; set; } = "";
        public string? NomAppel { get; set; }
        public string? Email { get; set; }
        public string? Telephone { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}