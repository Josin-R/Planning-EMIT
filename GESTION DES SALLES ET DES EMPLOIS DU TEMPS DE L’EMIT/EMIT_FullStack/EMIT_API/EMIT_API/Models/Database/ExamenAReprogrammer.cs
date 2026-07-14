namespace EMIT_API.Models.Database
{
    public class ExamenAReprogrammer
    {
        public int Id { get; set; }
        public int ExamenId { get; set; }
        public int CoursPrioritaireId { get; set; }
        public bool Traite { get; set; }
        public DateTime? CreatedAt { get; set; }

        // Pour affichage côté scolarité
        public string? ExamenMatiereNom { get; set; }
        public string? ExamenGroupeNom { get; set; }
        public string? ExamenDateOriginale { get; set; }
        public string? CoursPrioritaireInfo { get; set; }
    }
}
