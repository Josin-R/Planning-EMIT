// Models/DTOs/EmploiDuTempsCreateDto.cs
using System;
using System.ComponentModel.DataAnnotations;

namespace EMIT_API.Models.DTOs
{
    public class EmploiDuTempsCreateDto
    {
        [Required(ErrorMessage = "La date de début est requise")]
        public DateTime DateDebut { get; set; }

        public DateTime? DateFin { get; set; }

        [Required(ErrorMessage = "Le jour de la semaine est requis")]
        [Range(1, 7, ErrorMessage = "JourDeLaSemaine doit être entre 1 (Lundi) et 7 (Dimanche)")]
        public int JourDeLaSemaine { get; set; }

        [Required(ErrorMessage = "L'heure de début est requise")]
        public string HeureDebut { get; set; } = string.Empty;

        [Required(ErrorMessage = "L'heure de fin est requise")]
        public string HeureFin { get; set; } = string.Empty;

        [Required(ErrorMessage = "La matière est requise")]
        public int MatiereId { get; set; }

        [Required(ErrorMessage = "L'enseignant est requis")]
        public int EnseignantId { get; set; }

        [Required(ErrorMessage = "La salle est requise")]
        public int SalleId { get; set; }

        [Required(ErrorMessage = "Le groupe est requis")]
        public int GroupeId { get; set; }

        public string TypeCours { get; set; } = "Cours";

        public string Session { get; set; } = "Normale";

        // ⭐ Ajouter cette propriété si elle n'existe pas déjà
        public bool EstPrioritaire { get; set; } = false;
    }
}