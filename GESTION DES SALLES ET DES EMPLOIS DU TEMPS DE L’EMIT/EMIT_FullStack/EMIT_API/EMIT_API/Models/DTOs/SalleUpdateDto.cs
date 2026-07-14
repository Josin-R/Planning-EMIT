// Models/DTOs/SalleUpdateDto.cs
using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class SalleUpdateDto
    {
        [Required(ErrorMessage = "Le nom de la salle est requis")]
        [MinLength(2, ErrorMessage = "Le nom doit contenir au moins 2 caractères")]
        public string Nom { get; set; } = string.Empty;
    }
}