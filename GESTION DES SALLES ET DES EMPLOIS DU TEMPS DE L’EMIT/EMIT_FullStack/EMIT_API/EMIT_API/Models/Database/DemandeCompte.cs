using System;

namespace EMIT_API.Models.Database
{
    public class DemandeCompte
    {
        public int Id { get; set; }
        public int EnseignantId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string MotDePasseHash { get; set; } = string.Empty;
        public string? Statut { get; set; }
        public DateTime? DateDemande { get; set; }
        public DateTime? DateTraitement { get; set; }
        public string? Commentaire { get; set; }
        public int? TraitePar { get; set; }

        // Extra fields populated from Enseignant join
        public string? Titre { get; set; }
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? Telephone { get; set; }
    }
}