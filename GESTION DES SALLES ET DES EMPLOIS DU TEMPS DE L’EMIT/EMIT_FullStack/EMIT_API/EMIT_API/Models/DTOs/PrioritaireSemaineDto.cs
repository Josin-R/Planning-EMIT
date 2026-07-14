namespace EMIT_API.Models.DTOs
{
    public class PrioritaireSemaineDto
    {
        public DateTime DateDebut { get; set; }
        public DateTime DateFin { get; set; }
        public string HeureDebut { get; set; } = "";
        public string HeureFin { get; set; } = "";
        public int MatiereId { get; set; }
        public int EnseignantId { get; set; }
        public int SalleId { get; set; }
        public int GroupeId { get; set; }
        public string? TypeIntervenant { get; set; }
    }
}
