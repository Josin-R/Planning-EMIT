using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class EnseignantRegisterDto
    {
        [Required(ErrorMessage = "Le titre est requis")]
        [RegularExpression("^(Dr|Mr|Mme|Pr)$")]
        public string Titre { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le nom est requis")]
        [RegularExpression(@"^[A-Za-zÀ-ÿ\s]+$")]
        public string Nom { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le prénom est requis")]
        [RegularExpression(@"^[A-Za-zÀ-ÿ\s]+$")]
        public string Prenom { get; set; } = string.Empty;

        [Required(ErrorMessage = "Le nom d'appel est requis")]
        [RegularExpression(@"^[A-Za-zÀ-ÿ\s]+$")]
        public string NomAppel { get; set; } = string.Empty;

        [Required(ErrorMessage = "L'email est requis")]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [RegularExpression(@"^[0-9]{9,10}$")]
        public string? Telephone { get; set; }

        [Required(ErrorMessage = "Le mot de passe est requis")]
        [MinLength(6)]
        public string MotDePasse { get; set; } = string.Empty;
    }
}