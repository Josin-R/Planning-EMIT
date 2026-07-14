// Models/DTOs/ChangePasswordAdminDto.cs
using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class ChangePasswordAdminDto
    {
        [Required(ErrorMessage = "Le mot de passe est requis")]
        [MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères")]
        public string MotDePasse { get; set; } = string.Empty;
    }
}