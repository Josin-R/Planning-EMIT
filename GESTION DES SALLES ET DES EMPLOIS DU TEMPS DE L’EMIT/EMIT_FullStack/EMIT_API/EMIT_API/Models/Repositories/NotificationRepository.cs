// Models/Repositories/NotificationRepository.cs
using EMIT_API.Models.Database;
using Microsoft.Extensions.Configuration;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace EMIT_API.Models.Repositories
{
    public class NotificationRepository : BaseRepository
    {
        public NotificationRepository(IConfiguration configuration) : base(configuration) { }

        // AJOUTER UNE NOTIFICATION
        public int Add(Notification notification)
        {
            string query = @"
                INSERT INTO Notifications (Titre, Message, Type, Cible, ReferenceId, EstLue, DateCreation, DateLecture) 
                VALUES (@Titre, @Message, @Type, @Cible, @ReferenceId, @EstLue, @DateCreation, @DateLecture);
                SELECT SCOPE_IDENTITY();";

            var parameters = new SqlParameter[]
            {
                new SqlParameter("@Titre", notification.Titre ?? string.Empty),
                new SqlParameter("@Message", notification.Message ?? string.Empty),
                new SqlParameter("@Type", notification.Type ?? "info"),
                new SqlParameter("@Cible", notification.Cible ?? "tous"),
                new SqlParameter("@ReferenceId", notification.ReferenceId.HasValue ? (object)notification.ReferenceId.Value : DBNull.Value),
                new SqlParameter("@EstLue", notification.EstLue),
                new SqlParameter("@DateCreation", notification.DateCreation),
                new SqlParameter("@DateLecture", notification.DateLecture.HasValue ? (object)notification.DateLecture.Value : DBNull.Value)
            };

            var result = ExecuteScalar(query, parameters);
            return result != null ? Convert.ToInt32(result) : 0;
        }

        // RÉCUPÉRER LES NOTIFICATIONS POUR LA SCOLAIRITÉ
        public List<Notification> GetForScolarite(int limit = 50)
        {
            var notifications = new List<Notification>();
            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Message, Type, Cible, ReferenceId, EstLue, DateCreation, DateLecture 
                FROM Notifications 
                WHERE Cible IN ('tous', 'scolarite')
                ORDER BY DateCreation DESC
                OFFSET 0 ROWS FETCH NEXT @Limit ROWS ONLY",
                new[] { new SqlParameter("@Limit", limit) });

            foreach (DataRow row in dt.Rows)
            {
                notifications.Add(MapToNotification(row));
            }
            return notifications;
        }

        // COMPTER LES NOTIFICATIONS NON LUES POUR LA SCOLAIRITÉ
        public int CountUnreadForScolarite()
        {
            var result = ExecuteScalar(@"
                SELECT COUNT(*) FROM Notifications 
                WHERE Cible IN ('tous', 'scolarite') AND EstLue = 0");
            return result != null ? Convert.ToInt32(result) : 0;
        }

        // MARQUER UNE NOTIFICATION COMME LUE
        public bool MarkAsRead(int id)
        {
            string query = @"
                UPDATE Notifications 
                SET EstLue = 1, DateLecture = GETDATE() 
                WHERE Id = @Id";

            var result = ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
            return result > 0;
        }

        // MARQUER TOUTES LES NOTIFICATIONS COMME LUES
        public int MarkAllAsRead(string cible)
        {
            string query = @"
                UPDATE Notifications 
                SET EstLue = 1, DateLecture = GETDATE() 
                WHERE Cible = @Cible AND EstLue = 0";

            var result = ExecuteNonQuery(query, new[] { new SqlParameter("@Cible", cible) });
            return result;
        }

        // RÉCUPÉRER UNE NOTIFICATION PAR ID
        public Notification? GetById(int id)
        {
            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Message, Type, Cible, ReferenceId, EstLue, DateCreation, DateLecture 
                FROM Notifications 
                WHERE Id = @Id",
                new[] { new SqlParameter("@Id", id) });

            if (dt.Rows.Count > 0)
            {
                return MapToNotification(dt.Rows[0]);
            }
            return null;
        }

        // SUPPRIMER UNE NOTIFICATION
        public int Delete(int id)
        {
            string query = "DELETE FROM Notifications WHERE Id = @Id";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@Id", id) });
        }

        // SUPPRIMER LES NOTIFICATIONS ANCIENNES
        public int DeleteOldNotifications(int daysOld = 30)
        {
            string query = "DELETE FROM Notifications WHERE DateCreation < DATEADD(DAY, -@DaysOld, GETDATE())";
            return ExecuteNonQuery(query, new[] { new SqlParameter("@DaysOld", daysOld) });
        }

        // RÉCUPÉRER TOUTES LES NOTIFICATIONS (pour admin)
        public List<Notification> GetAll(int limit = 100)
        {
            var notifications = new List<Notification>();
            var dt = ExecuteQuery(@"
                SELECT Id, Titre, Message, Type, Cible, ReferenceId, EstLue, DateCreation, DateLecture 
                FROM Notifications 
                ORDER BY DateCreation DESC
                OFFSET 0 ROWS FETCH NEXT @Limit ROWS ONLY",
                new[] { new SqlParameter("@Limit", limit) });

            foreach (DataRow row in dt.Rows)
            {
                notifications.Add(MapToNotification(row));
            }
            return notifications;
        }

        // MAPPING
        private Notification MapToNotification(DataRow row)
        {
            return new Notification
            {
                Id = Convert.ToInt32(row["Id"]),
                Titre = row["Titre"]?.ToString() ?? string.Empty,
                Message = row["Message"]?.ToString() ?? string.Empty,
                Type = row["Type"]?.ToString() ?? "info",
                Cible = row["Cible"]?.ToString() ?? "tous",
                ReferenceId = row["ReferenceId"] != DBNull.Value ? Convert.ToInt32(row["ReferenceId"]) : (int?)null,
                EstLue = Convert.ToBoolean(row["EstLue"]),
                DateCreation = Convert.ToDateTime(row["DateCreation"]),
                DateLecture = row["DateLecture"] != DBNull.Value ? Convert.ToDateTime(row["DateLecture"]) : (DateTime?)null
            };
        }
    }
}