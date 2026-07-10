namespace EMIT_API.Models.DTOs
{
    public class MatiereWithEnseignantsDto
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string EnseignantsNoms { get; set; } = string.Empty;
    }
}