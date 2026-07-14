// Models/Database/EmploiDuTemps.cs
using System;

namespace EMIT_API.Models.Database
{
    public class EmploiDuTemps
    {
        public int Id { get; set; }

        // ─── DATES ──────────────────────────────────────────────────────────────
        public DateTime DateDebut { get; set; }
        public DateTime? DateFin { get; set; }
        public DateTime? Jour { get; set; } // Date du cours (peut être différente de DateDebut pour les cours récurrents)
        public int JourDeLaSemaine { get; set; } // 1=Lundi, 2=Mardi, 3=Mercredi, 4=Jeudi, 5=Vendredi

        // ─── HEURES ──────────────────────────────────────────────────────────────
        public TimeSpan HeureDebut { get; set; }
        public TimeSpan HeureFin { get; set; }

        // ─── CLÉS ÉTRANGÈRES ──────────────────────────────────────────────────
        public int MatiereId { get; set; }
        public int SalleId { get; set; }
        public int GroupeId { get; set; }
        public int EnseignantId { get; set; }

        // ─── INFORMATIONS SUPPLÉMENTAIRES ──────────────────────────────────────
        public string TypeCours { get; set; } = "Cours"; // "Cours" ou "Examen"
        public string Session { get; set; } = "Normale"; // "Normale" ou "Rattrapage"

        // ─── TIMESTAMPS ──────────────────────────────────────────────────────────
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

        // ─── PROPRIÉTÉS DE NAVIGATION (pour affichage) ──────────────────────────
        public string? MatiereNom { get; set; }
        public string? SalleNom { get; set; }
        public string? GroupeNom { get; set; }
        public string? EnseignantNom { get; set; }

        // ─── PROPRIÉTÉS CALCULÉES ──────────────────────────────────────────────
        public string JourNom => JourDeLaSemaine switch
        {
            1 => "Lundi",
            2 => "Mardi",
            3 => "Mercredi",
            4 => "Jeudi",
            5 => "Vendredi",
            6 => "Samedi",
            7 => "Dimanche",
            _ => "Inconnu"
        };

        public bool EstActif => DateFin == null || DateFin.Value.Date >= DateTime.Today;
        public bool EstExamen => TypeCours?.ToLower() == "examen";
        public bool EstRattrapage => Session?.ToLower() == "rattrapage";
        public bool EstPrioritaire { get; set; } = false;
        public string? TypeIntervenant { get; set; } // ex: "Missionnaire"
        // ─── FORMATAGE POUR L'AFFICHAGE ──────────────────────────────────────────
        public string HeureDebutFormate => HeureDebut.ToString(@"hh\:mm");
        public string HeureFinFormate => HeureFin.ToString(@"hh\:mm");
        public string Periode => $"{HeureDebutFormate} - {HeureFinFormate}";

        public string DateDebutFormate => DateDebut.ToString("dd/MM/yyyy");
        public string DateFinFormate => DateFin?.ToString("dd/MM/yyyy") ?? "—";

        public string InfoComplete => $"{MatiereNom} - {GroupeNom} - {SalleNom}";
        public string InfoCours => $"{MatiereNom} ({TypeCours}) - {Periode}";
    }
}