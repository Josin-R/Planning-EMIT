using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class MatiereEnseignantCreateDto
    {
        [Required]
        public int MatiereId { get; set; }

        [Required]
        public int EnseignantId { get; set; }
    }
}