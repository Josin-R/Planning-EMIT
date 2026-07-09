using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class TraiterDemandeDto
    {
        [Required]
        public int DemandeId { get; set; }

        [Required]
        [RegularExpression("^(accepter|refuser)$", ErrorMessage = "Action doit être 'accepter' ou 'refuser'")]
        public string Action { get; set; } = string.Empty;

        public string? Commentaire { get; set; }
    }
}