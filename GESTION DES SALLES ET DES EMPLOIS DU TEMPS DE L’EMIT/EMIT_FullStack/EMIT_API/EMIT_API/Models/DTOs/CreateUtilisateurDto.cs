// Models/DTOs/CreateUtilisateurDto.cs
using System;

namespace EMIT_API.Models.DTOs
{
    public class CreateUtilisateurDto
    {
        public string Email { get; set; } = string.Empty;
        public string MotDePasse { get; set; } = string.Empty;
        public string? Role { get; set; }
        public int? ReferenceId { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? Adresse { get; set; }
        public string? Telephone { get; set; }
    }
}