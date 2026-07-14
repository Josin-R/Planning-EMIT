// EMIT_API/Services/SalleStatusUpdateService.cs
using EMIT_API.Models.Repositories;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace EMIT_API.Services
{
    public class SalleStatusUpdateService : BackgroundService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<SalleStatusUpdateService> _logger;

        public SalleStatusUpdateService(IConfiguration configuration, ILogger<SalleStatusUpdateService> logger)
        {
            _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("🚀 Service de mise à jour des statuts des salles démarré");

            // Attendre 2 minutes après le démarrage pour laisser le temps au serveur de se lancer
            await Task.Delay(TimeSpan.FromMinutes(2), stoppingToken);

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    // Calculer le prochain passage (minuit)
                    var now = DateTime.Now;
                    var nextRun = now.Date.AddDays(1);
                    var delay = nextRun - now;

                    _logger.LogInformation($"⏰ Prochaine mise à jour des statuts à {nextRun:yyyy-MM-dd HH:mm:ss}");

                    // Attendre jusqu'à minuit
                    await Task.Delay(delay, stoppingToken);

                    if (!stoppingToken.IsCancellationRequested)
                    {
                        // Utiliser un bloc using pour s'assurer que le repository est correctement libéré
                        using (var salleRepo = new SalleRepository(_configuration))
                        {
                            var today = DateTime.Today;

                            // Mettre à jour les statuts pour aujourd'hui
                            salleRepo.UpdateAllSallesStatus(today);

                            // Mettre à jour les statuts pour demain (cours qui commencent)
                            salleRepo.UpdateAllSallesStatus(today.AddDays(1));

                            _logger.LogInformation($"✅ Statuts des salles mis à jour pour {today:yyyy-MM-dd} et {today.AddDays(1):yyyy-MM-dd}");
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError($"❌ Erreur lors de la mise à jour des statuts: {ex.Message}");
                    // En cas d'erreur, attendre 1 heure avant de réessayer
                    await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
                }
            }

            _logger.LogInformation("🛑 Service de mise à jour des statuts des salles arrêté");
        }

        public override async Task StopAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("🛑 Arrêt du service de mise à jour des statuts des salles...");
            await base.StopAsync(stoppingToken);
        }
    }
}