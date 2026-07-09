using System;

namespace EMIT_API.Models.DTOs
{
    public class DemandeCompteDto
    {
        public int Id { get; set; }
        public int EnseignantId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? Statut { get; set; }
        public DateTime? DateDemande { get; set; }
        public DateTime? DateTraitement { get; set; }
        public string? Commentaire { get; set; }
        public string? EnseignantNom { get; set; }
        public string? EnseignantPrenom { get; set; }
        public string? EnseignantTitre { get; set; }
        public string? EnseignantTelephone { get; set; }
    }
}