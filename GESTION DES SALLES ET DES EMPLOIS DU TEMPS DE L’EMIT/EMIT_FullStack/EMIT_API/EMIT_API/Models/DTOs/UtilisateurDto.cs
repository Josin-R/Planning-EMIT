using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class UtilisateurCreateDto
    {
        [Required(ErrorMessage = "L'email est requis")]
        [EmailAddress(ErrorMessage = "Format d'email invalide")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le mot de passe est requis")]
        [MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères")]
        public string MotDePasse { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le rôle est requis")]
        [RegularExpression("^(scolarite|enseignant)$", ErrorMessage = "Le rôle doit être: scolarite ou enseignant")]
        public string Role { get; set; } = string.Empty;

        public int? ReferenceId { get; set; }
    }

    public class UtilisateurUpdateDto
    {
        [Required(ErrorMessage = "L'email est requis")]
        [EmailAddress(ErrorMessage = "Format d'email invalide")]
        public string Email { get; set; } = string.Empty;

        public string? MotDePasse { get; set; }

        [Required(ErrorMessage = "Le rôle est requis")]
        [RegularExpression("^(scolarite|enseignant)$", ErrorMessage = "Le rôle doit être: scolarite ou enseignant")]
        public string Role { get; set; } = string.Empty;

        public int? ReferenceId { get; set; }
    }

}