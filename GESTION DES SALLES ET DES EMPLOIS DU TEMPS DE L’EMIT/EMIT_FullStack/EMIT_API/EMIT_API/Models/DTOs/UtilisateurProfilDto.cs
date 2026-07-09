// Models/DTOs/UtilisateurProfilDto.cs
using System;

namespace EMIT_API.Models.DTOs
{
    public class UtilisateurProfilDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = "etudiant";
        public int? ReferenceId { get; set; }
        public string Statut { get; set; } = "en_attente";
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string? PhotoProfil { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? Adresse { get; set; }
        public string? Telephone { get; set; }
    }
}