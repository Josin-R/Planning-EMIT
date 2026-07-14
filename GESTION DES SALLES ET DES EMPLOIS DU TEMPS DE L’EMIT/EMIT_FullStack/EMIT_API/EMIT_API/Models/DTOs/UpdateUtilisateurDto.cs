// Models/DTOs/UpdateUtilisateurDto.cs
using System;

namespace EMIT_API.Models.DTOs
{
    public class UpdateUtilisateurDto
    {
        public string? Email { get; set; }
        public string? Role { get; set; }
        public int? ReferenceId { get; set; }
        public string? Statut { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? Adresse { get; set; }
        public string? Telephone { get; set; }
    }
}