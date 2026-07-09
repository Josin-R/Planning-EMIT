// Models/Database/Utilisateur.cs
using System;

namespace EMIT_API.Models.Database
{
    public class Utilisateur
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string MotDePasse { get; set; } = string.Empty;
        public string Role { get; set; } = "etudiant";
        public int? ReferenceId { get; set; }
        public string Statut { get; set; } = "en_attente";
        public string? TokenReset { get; set; }
        public DateTime? TokenExpiry { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        // PhotoProfil SUPPRIMÉ
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? Adresse { get; set; }
        public string? Telephone { get; set; }
    }
}