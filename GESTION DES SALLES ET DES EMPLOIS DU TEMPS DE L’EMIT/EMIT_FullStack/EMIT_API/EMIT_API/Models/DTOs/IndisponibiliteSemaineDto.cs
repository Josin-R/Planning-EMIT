namespace EMIT_API.Models.DTOs
{
    public class IndisponibiliteSemaineDto
    {
        public string DateDebut { get; set; } = string.Empty;
        public string DateFin { get; set; } = string.Empty;
        public string HeureDebut { get; set; } = string.Empty;
        public string HeureFin { get; set; } = string.Empty;
        public string? Raison { get; set; }
    }
}