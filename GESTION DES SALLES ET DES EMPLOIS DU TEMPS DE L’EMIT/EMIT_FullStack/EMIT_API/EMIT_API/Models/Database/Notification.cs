// Models/Database/Notification.cs
using System;

namespace EMIT_API.Models.Database
{
    public class Notification
    {
        public int Id { get; set; }
        public string Titre { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Type { get; set; } = "info"; // info, warning, danger, success
        public string Cible { get; set; } = "tous"; // tous, scolarite, enseignant, etudiant
        public int? ReferenceId { get; set; }
        public bool EstLue { get; set; } = false;
        public DateTime DateCreation { get; set; } = DateTime.Now;
        public DateTime? DateLecture { get; set; }
    }
}