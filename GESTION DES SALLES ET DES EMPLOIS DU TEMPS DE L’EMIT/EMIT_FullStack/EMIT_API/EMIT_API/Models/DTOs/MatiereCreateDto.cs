using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class MatiereCreateDto
    {
        [Required(ErrorMessage = "Le nom de la matière est requis")]
        [MinLength(2, ErrorMessage = "Le nom doit contenir au moins 2 caractères")]
        [MaxLength(200, ErrorMessage = "Le nom ne peut pas dépasser 200 caractères")]
        public string Nom { get; set; } = string.Empty;
    }
}