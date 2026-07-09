using System;

namespace EMIT_API.Models.Database
{
    public class ResetPassword
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
        public string? CodeVerification { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool Utilise { get; set; }
        public DateTime? CreatedAt { get; set; }
    }
}