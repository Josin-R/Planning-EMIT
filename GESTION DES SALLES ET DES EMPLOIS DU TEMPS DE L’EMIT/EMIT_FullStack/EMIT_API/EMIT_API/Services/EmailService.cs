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

        // ─── ENVOI EMAIL PENDANT L'INSCRIPTION ──────────────────────────────
        public async Task<bool> SendRegistrationPendingEmailAsync(string toEmail, string name, string appUrl)
        {
            try
            {
                var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
                var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
                var smtpUsername = _configuration["Smtp:Username"];
                var smtpPassword = _configuration["Smtp:Password"];
                var fromEmail = _configuration["Smtp:From"] ?? smtpUsername;
                var enableSsl = bool.Parse(_configuration["Smtp:EnableSsl"] ?? "true");

                if (string.IsNullOrEmpty(smtpUsername) || string.IsNullOrEmpty(smtpPassword))
                {
                    Console.WriteLine($"Configuration email manquante. Email non envoyé à {toEmail}");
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

                var subject = "Demande d'inscription en attente - EMIT";
                var body = $@"
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset='UTF-8'>
                        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                        <title>Demande d'inscription en attente</title>
                        <style>
                            * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                            body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #2d3748; background: #f7fafc; }}
                            .container {{ max-width: 580px; margin: 0 auto; padding: 40px 20px; }}
                            .card {{ background: #ffffff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04); overflow: hidden; }}
                            .header {{ background: #1a202c; color: white; padding: 32px 40px; border-bottom: 4px solid #D69E2E; }}
                            .header h2 {{ font-size: 22px; font-weight: 600; letter-spacing: -0.5px; margin: 0; }}
                            .header p {{ font-size: 14px; opacity: 0.7; margin-top: 4px; font-weight: 300; }}
                            .content {{ padding: 40px 40px 32px; }}
                            .greeting {{ font-size: 16px; color: #2d3748; margin-bottom: 20px; }}
                            .greeting strong {{ color: #1a202c; }}
                            .message {{ color: #4a5568; font-size: 15px; margin-bottom: 16px; }}
                            .info-box {{ background: #fefcbf; border-left: 4px solid #D69E2E; padding: 16px 20px; border-radius: 4px; margin: 24px 0; }}
                            .info-box p {{ font-size: 14px; color: #744210; margin: 4px 0; }}
                            .info-box strong {{ color: #6B3A00; }}
                            .button-container {{ text-align: center; margin: 32px 0 28px; }}
                            .button {{ display: inline-block; padding: 12px 36px; background: #1a202c; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 15px; border: 1px solid #2d3748; }}
                            .button:hover {{ background: #2d3748; }}
                            .divider {{ border: none; border-top: 1px solid #e2e8f0; margin: 28px 0; }}
                            .footer {{ padding: 24px 40px; text-align: center; border-top: 1px solid #edf2f7; background: #fafbfc; }}
                            .footer p {{ font-size: 12px; color: #a0aec0; margin: 4px 0; }}
                            .footer .copyright {{ color: #718096; font-size: 13px; font-weight: 500; }}
                        </style>
                    </head>
                    <body>
                        <div class='container'>
                            <div class='card'>
                                <div class='header'>
                                    <h2>EMIT</h2>
                                    <p>Demande d'inscription en attente</p>
                                </div>
                                <div class='content'>
                                    <p class='greeting'>Bonjour <strong>{name}</strong>,</p>
                                    <p class='message'>
                                        Nous avons bien reçu votre demande d'inscription sur la plateforme EMIT.
                                    </p>
                                    <div class='info-box'>
                                        <p><strong>📋 Votre demande est en attente de validation</strong></p>
                                        <p>Le service de scolarité examinera votre demande dans les plus brefs délais.</p>
                                        <p style='margin-top: 8px;'>Vous recevrez un email de confirmation une fois votre compte activé.</p>
                                    </div>
                                    <p class='message' style='font-size: 14px; color: #718096;'>
                                        Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email.
                                    </p>
                                    <div class='button-container'>
                                        <a href='{appUrl}/login' class='button'>Accéder à la plateforme</a>
                                    </div>
                                    <hr class='divider'>
                                </div>
                                <div class='footer'>
                                    <p class='copyright'>EMIT - École de Management et d'Innovation Technologique</p>
                                    <p class='note'>Cet email a été envoyé automatiquement, veuillez ne pas y répondre.</p>
                                    <p style='margin-top: 8px;'>&copy; {DateTime.Now.Year} EMIT. Tous droits réservés.</p>
                                </div>
                            </div>
                        </div>
                    </body>
                    </html>
                ";

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(fromEmail, "EMIT - Inscription"),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true,
                    Priority = MailPriority.Normal
                };
                mailMessage.To.Add(toEmail);

                await client.SendMailAsync(mailMessage);
                Console.WriteLine($"Email de demande en attente envoyé à {toEmail}");
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"" +
                    $"`mErreur envoi email demande en attente: {ex.Message}");
                return false;
            }
        }

        // ─── ENVOI EMAIL D'ACCEPTATION ──────────────────────────────────────
        public async Task<bool> SendRegistrationApprovedEmailAsync(string toEmail, string name, string appUrl)
        {
            try
            {
                var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
                var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
                var smtpUsername = _configuration["Smtp:Username"];
                var smtpPassword = _configuration["Smtp:Password"];
                var fromEmail = _configuration["Smtp:From"] ?? smtpUsername;
                var enableSsl = bool.Parse(_configuration["Smtp:EnableSsl"] ?? "true");

                if (string.IsNullOrEmpty(smtpUsername) || string.IsNullOrEmpty(smtpPassword))
                {
                    Console.WriteLine($"⚠️ Configuration email manquante. Email non envoyé à {toEmail}");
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

                var subject = "✅ Votre compte EMIT a été activé !";
                var body = $@"
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset='UTF-8'>
                        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                        <title>Compte activé - EMIT</title>
                        <style>
                            * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                            body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #2d3748; background: #f7fafc; }}
                            .container {{ max-width: 580px; margin: 0 auto; padding: 40px 20px; }}
                            .card {{ background: #ffffff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04); overflow: hidden; }}
                            .header {{ background: #1a202c; color: white; padding: 32px 40px; border-bottom: 4px solid #48BB78; }}
                            .header h2 {{ font-size: 22px; font-weight: 600; letter-spacing: -0.5px; margin: 0; }}
                            .header p {{ font-size: 14px; opacity: 0.7; margin-top: 4px; font-weight: 300; }}
                            .content {{ padding: 40px 40px 32px; }}
                            .greeting {{ font-size: 16px; color: #2d3748; margin-bottom: 20px; }}
                            .greeting strong {{ color: #1a202c; }}
                            .message {{ color: #4a5568; font-size: 15px; margin-bottom: 16px; }}
                            .success-box {{ background: #f0fff4; border-left: 4px solid #48BB78; padding: 16px 20px; border-radius: 4px; margin: 24px 0; }}
                            .success-box p {{ font-size: 14px; color: #22543D; margin: 4px 0; }}
                            .success-box strong {{ color: #276749; }}
                            .button-container {{ text-align: center; margin: 32px 0 28px; }}
                            .button {{ display: inline-block; padding: 12px 36px; background: #48BB78; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 15px; border: 1px solid #38A169; }}
                            .button:hover {{ background: #38A169; }}
                            .divider {{ border: none; border-top: 1px solid #e2e8f0; margin: 28px 0; }}
                            .footer {{ padding: 24px 40px; text-align: center; border-top: 1px solid #edf2f7; background: #fafbfc; }}
                            .footer p {{ font-size: 12px; color: #a0aec0; margin: 4px 0; }}
                            .footer .copyright {{ color: #718096; font-size: 13px; font-weight: 500; }}
                        </style>
                    </head>
                    <body>
                        <div class='container'>
                            <div class='card'>
                                <div class='header'>
                                    <h2>EMIT</h2>
                                    <p>Compte activé avec succès</p>
                                </div>
                                <div class='content'>
                                    <p class='greeting'>Bonjour <strong>{name}</strong>,</p>
                                    <p class='message'>
                                        Félicitations ! Votre demande d'inscription sur la plateforme EMIT a été acceptée.
                                    </p>
                                    <div class='success-box'>
                                        <p><strong>Votre compte est maintenant actif</strong></p>
                                        <p>Vous pouvez dès à présent vous connecter à la plateforme avec vos identifiants.</p>
                                    </div>
                                    <p class='message' style='font-size: 14px; color: #718096;'>
                                        Si vous avez des questions, n'hésitez pas à contacter le service de scolarité.
                                    </p>
                                    <div class='button-container'>
                                        <a href='{appUrl}/login' class='button'>🔐 Me connecter</a>
                                    </div>
                                    <hr class='divider'>
                                </div>
                                <div class='footer'>
                                    <p class='copyright'>EMIT - École de Management et d'Innovation Technologique</p>
                                    <p class='note'>Cet email a été envoyé automatiquement, veuillez ne pas y répondre.</p>
                                    <p style='margin-top: 8px;'>&copy; {DateTime.Now.Year} EMIT. Tous droits réservés.</p>
                                </div>
                            </div>
                        </div>
                    </body>
                    </html>
                ";

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(fromEmail, "EMIT - Validation inscription"),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true,
                    Priority = MailPriority.High
                };
                mailMessage.To.Add(toEmail);

                await client.SendMailAsync(mailMessage);
                Console.WriteLine($"Email d'acceptation envoyé à {toEmail}");
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur envoi email acceptation: {ex.Message}");
                return false;
            }
        }

        // ─── ENVOI EMAIL DE REFUS ───────────────────────────────────────────
        public async Task<bool> SendRegistrationRejectedEmailAsync(string toEmail, string name, string reason, string appUrl)
        {
            try
            {
                var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
                var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
                var smtpUsername = _configuration["Smtp:Username"];
                var smtpPassword = _configuration["Smtp:Password"];
                var fromEmail = _configuration["Smtp:From"] ?? smtpUsername;
                var enableSsl = bool.Parse(_configuration["Smtp:EnableSsl"] ?? "true");

                if (string.IsNullOrEmpty(smtpUsername) || string.IsNullOrEmpty(smtpPassword))
                {
                    Console.WriteLine($"⚠️ Configuration email manquante. Email non envoyé à {toEmail}");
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

                var subject = "❌ Demande d'inscription EMIT - Non retenue";
                var body = $@"
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset='UTF-8'>
                        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                        <title>Demande d'inscription - EMIT</title>
                        <style>
                            * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                            body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #2d3748; background: #f7fafc; }}
                            .container {{ max-width: 580px; margin: 0 auto; padding: 40px 20px; }}
                            .card {{ background: #ffffff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04); overflow: hidden; }}
                            .header {{ background: #1a202c; color: white; padding: 32px 40px; border-bottom: 4px solid #FC8181; }}
                            .header h2 {{ font-size: 22px; font-weight: 600; letter-spacing: -0.5px; margin: 0; }}
                            .header p {{ font-size: 14px; opacity: 0.7; margin-top: 4px; font-weight: 300; }}
                            .content {{ padding: 40px 40px 32px; }}
                            .greeting {{ font-size: 16px; color: #2d3748; margin-bottom: 20px; }}
                            .greeting strong {{ color: #1a202c; }}
                            .message {{ color: #4a5568; font-size: 15px; margin-bottom: 16px; }}
                            .refusal-box {{ background: #fff5f5; border-left: 4px solid #FC8181; padding: 16px 20px; border-radius: 4px; margin: 24px 0; }}
                            .refusal-box p {{ font-size: 14px; color: #9B2C2C; margin: 4px 0; }}
                            .refusal-box strong {{ color: #742A2A; }}
                            .reason-box {{ background: #f7fafc; padding: 16px 20px; border-radius: 8px; margin: 16px 0; border: 1px solid #e2e8f0; }}
                            .reason-box p {{ font-size: 14px; color: #4a5568; margin: 0; }}
                            .reason-box strong {{ color: #1a202c; }}
                            .button-container {{ text-align: center; margin: 32px 0 28px; }}
                            .button {{ display: inline-block; padding: 12px 36px; background: #1a202c; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 15px; border: 1px solid #2d3748; }}
                            .button:hover {{ background: #2d3748; }}
                            .divider {{ border: none; border-top: 1px solid #e2e8f0; margin: 28px 0; }}
                            .footer {{ padding: 24px 40px; text-align: center; border-top: 1px solid #edf2f7; background: #fafbfc; }}
                            .footer p {{ font-size: 12px; color: #a0aec0; margin: 4px 0; }}
                            .footer .copyright {{ color: #718096; font-size: 13px; font-weight: 500; }}
                        </style>
                    </head>
                    <body>
                        <div class='container'>
                            <div class='card'>
                                <div class='header'>
                                    <h2>EMIT</h2>
                                    <p>Demande d'inscription - Non retenue</p>
                                </div>
                                <div class='content'>
                                    <p class='greeting'>Bonjour <strong>{name}</strong>,</p>
                                    <p class='message'>
                                        Nous avons examiné votre demande d'inscription sur la plateforme EMIT.
                                    </p>
                                    <div class='refusal-box'>
                                        <p><strong>❌ Votre demande n'a pas été retenue</strong></p>
                                        <p>Nous vous remercions de l'intérêt que vous portez à notre établissement.</p>
                                    </div>
                                    <div class='reason-box'>
                                        <p><strong>Motif :</strong></p>
                                        <p style='margin-top: 8px;'>{reason}</p>
                                    </div>
                                    <p class='message' style='font-size: 14px; color: #718096;'>
                                        Si vous souhaitez plus d'informations, vous pouvez contacter le service de scolarité.
                                    </p>
                                    <div class='button-container'>
                                        <a href='{appUrl}' class='button'>Visiter le site EMIT</a>
                                    </div>
                                    <hr class='divider'>
                                </div>
                                <div class='footer'>
                                    <p class='copyright'>EMIT - École de Management et d'Innovation Technologique</p>
                                    <p class='note'>Cet email a été envoyé automatiquement, veuillez ne pas y répondre.</p>
                                    <p style='margin-top: 8px;'>&copy; {DateTime.Now.Year} EMIT. Tous droits réservés.</p>
                                </div>
                            </div>
                        </div>
                    </body>
                    </html>
                ";

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(fromEmail, "EMIT - Demande d'inscription"),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true,
                    Priority = MailPriority.Normal
                };
                mailMessage.To.Add(toEmail);

                await client.SendMailAsync(mailMessage);
                Console.WriteLine($"✅ Email de refus envoyé à {toEmail}");
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Erreur envoi email refus: {ex.Message}");
                return false;
            }
        }

        // ─── ENVOI CODE RÉINITIALISATION (EXISTANT) ────────────────────────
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
                    Console.WriteLine($"⚠️ Configuration email manquante. Code pour {toEmail}: {code}");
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

                var subject = "🔐 Réinitialisation de votre mot de passe - EMIT";
                var body = $@"
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset='UTF-8'>
                        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                        <title>Réinitialisation du mot de passe</title>
                        <style>
                            * {{ margin: 0; padding: 0; box-sizing: border-box; }}
                            body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #2d3748; background: #f7fafc; }}
                            .container {{ max-width: 580px; margin: 0 auto; padding: 40px 20px; }}
                            .card {{ background: #ffffff; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04); overflow: hidden; }}
                            .header {{ background: #1a202c; color: white; padding: 32px 40px; border-bottom: 4px solid #4a5568; }}
                            .header h2 {{ font-size: 22px; font-weight: 600; letter-spacing: -0.5px; margin: 0; }}
                            .header p {{ font-size: 14px; opacity: 0.7; margin-top: 4px; font-weight: 300; }}
                            .content {{ padding: 40px 40px 32px; }}
                            .greeting {{ font-size: 16px; color: #2d3748; margin-bottom: 20px; }}
                            .greeting strong {{ color: #1a202c; }}
                            .message {{ color: #4a5568; font-size: 15px; margin-bottom: 28px; }}
                            .code-container {{ background: #f7fafc; border: 2px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 28px 0; text-align: center; }}
                            .code {{ font-family: 'SF Mono', 'Courier New', monospace; font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #1a202c; background: white; padding: 12px 24px; border-radius: 6px; display: inline-block; border: 1px solid #e2e8f0; }}
                            .info-box {{ background: #ebf8ff; border-left: 4px solid #3182ce; padding: 16px 20px; border-radius: 4px; margin: 24px 0; }}
                            .info-box p {{ font-size: 14px; color: #2c5282; margin: 4px 0; }}
                            .info-box strong {{ color: #1a365d; }}
                            .button-container {{ text-align: center; margin: 32px 0 28px; }}
                            .button {{ display: inline-block; padding: 12px 36px; background: #1a202c; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 15px; border: 1px solid #2d3748; }}
                            .button:hover {{ background: #2d3748; }}
                            .divider {{ border: none; border-top: 1px solid #e2e8f0; margin: 28px 0; }}
                            .footer {{ padding: 24px 40px; text-align: center; border-top: 1px solid #edf2f7; background: #fafbfc; }}
                            .footer p {{ font-size: 12px; color: #a0aec0; margin: 4px 0; }}
                            .footer .copyright {{ color: #718096; font-size: 13px; font-weight: 500; }}
                        </style>
                    </head>
                    <body>
                        <div class='container'>
                            <div class='card'>
                                <div class='header'>
                                    <h2>EMIT</h2>
                                    <p>🔐 Réinitialisation du mot de passe</p>
                                </div>
                                <div class='content'>
                                    <p class='greeting'>Bonjour <strong>{(!string.IsNullOrEmpty(name) ? name : "utilisateur")}</strong>,</p>
                                    <p class='message'>
                                        Nous avons reçu une demande de réinitialisation de votre mot de passe 
                                        pour votre compte EMIT. Utilisez le code ci-dessous pour poursuivre.
                                    </p>
                                    <div class='code-container'>
                                        <span class='code'>{code}</span>
                                    </div>
                                    <div class='info-box'>
                                        <p><strong>⏱️ Ce code est valable 15 minutes</strong></p>
                                        <p>🔒 Pour votre sécurité, ne partagez jamais ce code avec personne</p>
                                    </div>
                                    <p class='message' style='font-size: 14px; color: #718096;'>
                                        Si vous n'avez pas demandé cette réinitialisation, ignorez simplement cet email.
                                    </p>
                                    <div class='button-container'>
                                        <a href='{appUrl}/login' class='button'>Accéder à mon compte</a>
                                    </div>
                                    <hr class='divider'>
                                </div>
                                <div class='footer'>
                                    <p class='copyright'>EMIT - École de Management et d'Innovation Technologique</p>
                                    <p class='note'>Cet email a été envoyé automatiquement, veuillez ne pas y répondre.</p>
                                    <p style='margin-top: 8px;'>&copy; {DateTime.Now.Year} EMIT. Tous droits réservés.</p>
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
                Console.WriteLine($"Email de réinitialisation envoyé à {toEmail}");
                return true;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Erreur envoi email réinitialisation: {ex.Message}");
                return false;
            }
        }
    }
}