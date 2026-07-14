namespace EMIT_API.Models.DTOs
{
    public class IndisponibiliteDto
    {
        public string Jour { get; set; } = string.Empty;
        public string HeureDebut { get; set; } = string.Empty;
        public string HeureFin { get; set; } = string.Empty;
        public string? Raison { get; set; }
    }
}