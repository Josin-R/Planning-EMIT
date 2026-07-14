namespace EMIT_API.Models.Database
{
    public class MatiereEnseignantWithDetails
    {
        public int Id { get; set; }
        public int EnseignantId { get; set; }
        public string? Titre { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string Prenom { get; set; } = string.Empty;
        public string? NomAppel { get; set; }
        public string? Email { get; set; }
        public string? Telephone { get; set; }
        public string? GroupeId { get; set; }
        public string? Niveau { get; set; }
        public string? GroupeNom { get; set; }
        public string? TitreNomAppel { get; set; }
    }
}