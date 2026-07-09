// Utils/PasswordHelper.cs
using System;
using System.Security.Cryptography;
using System.Text;

namespace EMIT_API.Utils
{
    public static class PasswordHelper
    {
        // Hacher un mot de passe avec SHA256
        public static string HashPassword(string password)
        {
            if (string.IsNullOrEmpty(password))
                return string.Empty;

            using (var sha256 = SHA256.Create())
            {
                byte[] hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        // Vérifier un mot de passe
        public static bool VerifyPassword(string inputPassword, string storedHash)
        {
            if (string.IsNullOrEmpty(inputPassword) || string.IsNullOrEmpty(storedHash))
                return false;

            string hashOfInput = HashPassword(inputPassword);
            return hashOfInput == storedHash;
        }
    }
}