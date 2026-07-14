namespace EMIT_API.Models.DTOs
{
    public class IndisponibiliteMoisDto
    {
        public int Mois { get; set; }
        public int Annee { get; set; }
        public string HeureDebut { get; set; } = string.Empty;
        public string HeureFin { get; set; } = string.Empty;
        public string? Raison { get; set; }
        public bool ExclureWeekend { get; set; } = true;
    }
}