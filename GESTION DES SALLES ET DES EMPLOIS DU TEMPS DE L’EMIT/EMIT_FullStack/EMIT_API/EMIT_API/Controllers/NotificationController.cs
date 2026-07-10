// Controllers/NotificationsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EMIT_API.Models.Database;
using EMIT_API.Models.Repositories;
using System;
using System.Collections.Generic;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly NotificationRepository _notificationRepo;

        public NotificationsController(IConfiguration configuration)
        {
            _notificationRepo = new NotificationRepository(configuration);
        }

        // GET: api/Notifications/scolarite
        [HttpGet("scolarite")]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetForScolarite([FromQuery] int limit = 50)
        {
            try
            {
                var notifications = _notificationRepo.GetForScolarite(limit);
                var unreadCount = _notificationRepo.CountUnreadForScolarite();

                return Ok(new
                {
                    success = true,
                    data = notifications,
                    unreadCount = unreadCount
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // GET: api/Notifications/scolarite/unread-count
        [HttpGet("scolarite/unread-count")]
        [Authorize(Roles = "scolarite")]
        public IActionResult GetUnreadCountForScolarite()
        {
            try
            {
                var count = _notificationRepo.CountUnreadForScolarite();
                return Ok(new { success = true, unreadCount = count });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // PUT: api/Notifications/{id}/read
        [HttpPut("{id}/read")]
        [Authorize(Roles = "scolarite,enseignant")]
        public IActionResult MarkAsRead(int id)
        {
            try
            {
                var result = _notificationRepo.MarkAsRead(id);
                if (result)
                {
                    return Ok(new { success = true, message = "Notification marquée comme lue" });
                }
                return Ok(new { success = false, message = "Notification non trouvée" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // PUT: api/Notifications/mark-all-read
        [HttpPut("mark-all-read")]
        [Authorize(Roles = "scolarite")]
        public IActionResult MarkAllAsRead()
        {
            try
            {
                var count = _notificationRepo.MarkAllAsRead("scolarite");
                return Ok(new { success = true, message = $"{count} notification(s) marquée(s) comme lue(s)" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }
}