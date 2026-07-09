// Services/EmailService.cs
using System;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

namespace EMIT_API.Services
{
    public class EmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<bool> SendResetCodeAsync(string toEmail, string code, string name = "")
        {
            try
            {
                var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
                var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
                var smtpUsername = _configuration["Smtp:Username"];
                var smtpPassword = _configuration["Smtp:Password"];
                var fromEmail = _configuration["Smtp:From"] ?? smtpUsername;
                var enableSsl = bool.Parse(_configuration["Smtp:EnableSsl"] ?? "true");
                var appUrl = _configuration["AppUrl"] ?? "http://localhost:3000";

                if (string.IsNullOrEmpty(smtpUsername) || string.IsNullOrEmpty(smtpPassword))
                {
                    Console.WriteLine("Configuration email manquante dans appsettings.json");
                    Console.WriteLine($"Code pour {toEmail}: {code}");
                    return false;
                }

                using var client = new SmtpClient(smtpHost, smtpPort)
                {
                    Credentials = new NetworkCredential(smtpUsername, smtpPassword),
                    EnableSsl = enableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    UseDefaultCredentials = false,
                    Timeout = 30000
                };

                var subject = "Réinitialisation de votre mot de passe - EMIT";
                var body = $@"
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset='UTF-8'>
                        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                        <title>Réinitialisation du mot de passe</title>
                        <style>
                            * {{
                                margin: 0;
                                padding: 0;
                                box-sizing: border-box;
                            }}
                            
                            body {{
                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                                line-height: 1.6;
                                color: #2d3748;
                                background: #f7fafc;
                                -webkit-font-smoothing: antialiased;
                            }}
                            
                            .container {{
                                max-width: 580px;
                                margin: 0 auto;
                                padding: 40px 20px;
                            }}
                            
                            .card {{
                                background: #ffffff;
                                border-radius: 12px;
                                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
                                overflow: hidden;
                            }}
                            
                            .header {{
                                background: #1a202c;
                                color: white;
                                padding: 32px 40px;
                                border-bottom: 4px solid #4a5568;
                            }}
                            
                            .header h2 {{
                                font-size: 22px;
                                font-weight: 600;
                                letter-spacing: -0.5px;
                                margin: 0;
                            }}
                            
                            .header p {{
                                font-size: 14px;
                                opacity: 0.7;
                                margin-top: 4px;
                                font-weight: 300;
                            }}
                            
                            .content {{
                                padding: 40px 40px 32px;
                            }}
                            
                            .greeting {{
                                font-size: 16px;
                                color: #2d3748;
                                margin-bottom: 20px;
                            }}
                            
                            .greeting strong {{
                                color: #1a202c;
                            }}
                            
                            .message {{
                                color: #4a5568;
                                font-size: 15px;
                                margin-bottom: 28px;
                            }}
                            
                            .code-container {{
                                background: #f7fafc;
                                border: 2px solid #e2e8f0;
                                border-radius: 8px;
                                padding: 20px;
                                margin: 28px 0;
                                text-align: center;
                            }}
                            
                            .code {{
                                font-family: 'SF Mono', 'Courier New', monospace;
                                font-size: 36px;
                                font-weight: 700;
                                letter-spacing: 8px;
                                color: #1a202c;
                                background: white;
                                padding: 12px 24px;
                                border-radius: 6px;
                                display: inline-block;
                                border: 1px solid #e2e8f0;
                            }}
                            
                            .info-box {{
                                background: #ebf8ff;
                                border-left: 4px solid #3182ce;
                                padding: 16px 20px;
                                border-radius: 4px;
                                margin: 24px 0;
                            }}
                            
                            .info-box p {{
                                font-size: 14px;
                                color: #2c5282;
                                margin: 4px 0;
                            }}
                            
                            .info-box strong {{
                                color: #1a365d;
                            }}
                            
                            .button-container {{
                                text-align: center;
                                margin: 32px 0 28px;
                            }}
                            
                            .button {{
                                display: inline-block;
                                padding: 12px 36px;
                                background: #1a202c;
                                color: white;
                                text-decoration: none;
                                border-radius: 6px;
                                font-weight: 500;
                                font-size: 15px;
                                transition: background 0.2s ease;
                                border: 1px solid #2d3748;
                            }}
                            
                            .button:hover {{
                                background: #2d3748;
                            }}
                            
                            .divider {{
                                border: none;
                                border-top: 1px solid #e2e8f0;
                                margin: 28px 0;
                            }}
                            
                            .security-tips {{
                                background: #f7fafc;
                                padding: 20px 24px;
                                border-radius: 8px;
                                margin: 24px 0;
                            }}
                            
                            .security-tips p {{
                                font-size: 14px;
                                font-weight: 600;
                                color: #2d3748;
                                margin-bottom: 8px;
                            }}
                            
                            .security-tips ul {{
                                list-style: none;
                                padding: 0;
                                margin: 0;
                            }}
                            
                            .security-tips li {{
                                font-size: 13px;
                                color: #4a5568;
                                padding: 4px 0 4px 20px;
                                position: relative;
                            }}
                            
                            .security-tips li::before {{
                                content: '•';
                                position: absolute;
                                left: 0;
                                color: #718096;
                            }}
                            
                            .footer {{
                                padding: 24px 40px;
                                text-align: center;
                                border-top: 1px solid #edf2f7;
                                background: #fafbfc;
                            }}
                            
                            .footer p {{
                                font-size: 12px;
                                color: #a0aec0;
                                margin: 4px 0;
                            }}
                            
                            .footer .copyright {{
                                color: #718096;
                                font-size: 13px;
                                font-weight: 500;
                            }}
                            
                            .footer .note {{
                                font-size: 11px;
                                color: #a0aec0;
                                margin-top: 6px;
                            }}
                            
                            @media only screen and (max-width: 600px) {{
                                .container {{
                                    padding: 20px 12px;
                                }}
                                
                                .header {{
                                    padding: 24px 20px;
                                }}
                                
                                .content {{
                                    padding: 28px 20px 24px;
                                }}
                                
                                .code {{
                                    font-size: 28px;
                                    letter-spacing: 6px;
                                    padding: 10px 16px;
                                }}
                                
                                .button {{
                                    padding: 10px 28px;
                                    font-size: 14px;
                                }}
                                
                                .footer {{
                                    padding: 20px;
                                }}
                            }}
                        </style>
                    </head>
                    <body>
                        <div class='container'>
                            <div class='card'>
                                <div class='header'>
                                    <h2>EMIT</h2>
                                    <p>Réinitialisation du mot de passe</p>
                                </div>
                                
                                <div class='content'>
                                    <p class='greeting'>
                                        Bonjour <strong>{(!string.IsNullOrEmpty(name) ? name : "utilisateur")}</strong>,
                                    </p>
                                    
                                    <p class='message'>
                                        Nous avons reçu une demande de réinitialisation de votre mot de passe 
                                        pour votre compte EMIT. Utilisez le code ci-dessous pour poursuivre.
                                    </p>
                                    
                                    <div class='code-container'>
                                        <span class='code'>{code}</span>
                                    </div>
                                    
                                    <div class='info-box'>
                                        <p><strong>Ce code est valable 15 minutes</strong></p>
                                        <p>Pour votre sécurité, ne partagez jamais ce code avec personne</p>
                                    </div>
                                    
                                    <p class='message' style='font-size: 14px; color: #718096;'>
                                        Si vous n'avez pas demandé cette réinitialisation, ignorez simplement cet email.
                                    </p>
                                    
                                    <div class='button-container'>
                                        <a href='{appUrl}/login' class='button'>Accéder à mon compte</a>
                                    </div>
                                    
                                    <hr class='divider'>
                                    
                                    <div class='security-tips'>
                                        <p>Conseils de sécurité</p>
                                        <ul>
                                            <li>Utilisez un mot de passe unique pour chaque service</li>
                                            <li>Choisissez un mot de passe d'au moins 8 caractères avec des majuscules, minuscules, chiffres et symboles</li>
                                            <li>Activez l'authentification à deux facteurs si disponible</li>
                                        </ul>
                                    </div>
                                </div>
                                
                                <div class='footer'>
                                    <p class='copyright'>EMIT - École de Management et d'Innovation Technologique</p>
                                    <p class='note'>Cet email a été envoyé automatiquement, veuillez ne pas y répondre.</p>
                                    <p class='note' style='margin-top: 8px;'>&copy; {DateTime.Now.Year} EMIT. Tous droits réservés.</p>
                                </div>
                            </div>
                        </div>
                    </body>
                    </html>
                ";

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(fromEmail, "EMIT Support"),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true,
                    Priority = MailPriority.High
                };
                mailMessage.To.Add(toEmail);

                await client.SendMailAsync(mailMessage);
                Console.WriteLine($"Email de réinitialisation envoyé avec succès à {toEmail}");
                Console.WriteLine($"Code: {code}");
                return true;
            }
            catch (SmtpException smtpEx)
            {
                Console.WriteLine($"Erreur SMTP: {smtpEx.Message}");
                Console.WriteLine($"StatusCode: {smtpEx.StatusCode}");
                return false;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur lors de l'envoi de l'email: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                return false;
            }
        }
    }
}