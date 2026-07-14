namespace EMIT_API.Models.DTOs
{
    public class EnseignantCreateDto
    {
        public string Titre { get; set; } = string.Empty;
        public string Nom { get; set; } = string.Empty;
        public string Prenom { get; set; } = string.Empty;
        public string NomAppel { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Telephone { get; set; }
        public string MotDePasse { get; set; } = string.Empty;
    }
}