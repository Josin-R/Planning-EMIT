namespace EMIT_API.Models.Database
{
    public class PeriodeExclusion
    {
        public int Id { get; set; }
        public int EmploiDuTempsId { get; set; }
        public int CoursPrioritaireId { get; set; }
        public DateTime DateDebut { get; set; }
        public DateTime DateFin { get; set; }
        public DateTime? CreatedAt { get; set; }
    }
}
