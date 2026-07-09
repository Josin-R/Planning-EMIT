using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class VerifyCodeDto
    {
        [Required(ErrorMessage = "L'email est requis")]
        [EmailAddress(ErrorMessage = "Format d'email invalide")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le code de vérification est requis")]
        [MinLength(6, ErrorMessage = "Le code doit contenir 6 chiffres")]
        [MaxLength(6, ErrorMessage = "Le code doit contenir 6 chiffres")]
        public string Code { get; set; } = string.Empty;
    }
}