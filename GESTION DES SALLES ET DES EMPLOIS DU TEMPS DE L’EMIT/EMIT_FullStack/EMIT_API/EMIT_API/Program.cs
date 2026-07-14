// Program.cs
using EMIT_API.Models.Repositories;
using EMIT_API.Services;
using EMIT_API.Utils;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Enregistrer les repositories (INJECTION DE DÉPENDANCES)
builder.Services.AddScoped<IGroupeRepository, GroupeRepository>();
builder.Services.AddScoped<GroupeRepository>();
builder.Services.AddScoped<EnseignantRepository>();
builder.Services.AddScoped<IndisponibiliteRepository>();
builder.Services.AddScoped<EmploiDuTempsRepository>();
builder.Services.AddScoped<MatiereRepository>();
builder.Services.AddScoped<SalleRepository>();
builder.Services.AddScoped<UtilisateurRepository>();
builder.Services.AddScoped<NotificationRepository>();

// ─── AJOUT DU SERVICE DE MISE À JOUR DES STATUTS ─────────────
builder.Services.AddHostedService<SalleStatusUpdateService>();

// Configuration JWT
var jwtKey = builder.Configuration["Jwt:Key"] ?? "votre_clé_secrète_ici_au_moins_32_caractères_longue";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "EMIT_API";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "EMIT_Frontend";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };

        // Ajouter des logs pour le débogage JWT
        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                Console.WriteLine($"Authentication failed: {context.Exception.Message}");
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                Console.WriteLine("Token validated successfully");
                return Task.CompletedTask;
            },
            OnChallenge = context =>
            {
                Console.WriteLine($"Challenge: {context.Error}, {context.ErrorDescription}");
                return Task.CompletedTask;
            }
        };
    });

// Configuration CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowReactApp");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ─── CORRECTION DES MOTS DE PASSE ET MIGRATIONS AU DÉMARRAGE ─────────────
try
{
    Console.WriteLine("=== VÉRIFICATION ET CORRECTION DES MOTS DE PASSE ===");

    using (var scope = app.Services.CreateScope())
    {
        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var utilisateurRepo = new UtilisateurRepository(configuration);

        // Compter les utilisateurs
        var allUsers = utilisateurRepo.GetAll();
        Console.WriteLine($"Nombre total d'utilisateurs: {allUsers.Count}");

        // Corriger les mots de passe
        int fixedCount = utilisateurRepo.FixAllPasswords();
        Console.WriteLine($"{fixedCount} mots de passe corrigés et hashés");

        // Afficher les utilisateurs avec leurs statuts
        var users = utilisateurRepo.GetAll();
        foreach (var user in users)
        {
            bool isHashed = user.MotDePasse != null && user.MotDePasse.Contains('=') && user.MotDePasse.Length > 20;
            Console.WriteLine($"- {user.Email} ({user.Role}): Mot de passe {(isHashed ? "hashé ✓" : "en clair ⚠️")}");
        }

        // ─── MIGRATION DE LA BASE DE DONNÉES ──────────────────────────────────
        Console.WriteLine("=== MIGRATION DE LA BASE DE DONNÉES ===");
        string connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        if (!string.IsNullOrEmpty(connectionString))
        {
            using (SqlConnection conn = new SqlConnection(connectionString))
            {
                conn.Open();

                // 1. Vérifier et ajouter la colonne Session si elle n'existe pas
                string checkSessionQuery = @"
                    IF NOT EXISTS (
                        SELECT 1 
                        FROM sys.columns 
                        WHERE object_id = OBJECT_ID('EmploiDuTemps') 
                          AND name = 'Session'
                    )
                    BEGIN
                        ALTER TABLE EmploiDuTemps ADD Session NVARCHAR(50) NULL;
                        PRINT 'Colonne Session ajoutée avec succès';
                    END";
                using (SqlCommand cmd = new SqlCommand(checkSessionQuery, conn))
                {
                    cmd.ExecuteNonQuery();
                    Console.WriteLine("Migration de la colonne Session réussie ou colonne déjà existante.");
                }

                // 2. Vérifier et ajouter la colonne Jour si elle n'existe pas
                string checkJourQuery = @"
                    IF NOT EXISTS (
                        SELECT 1 
                        FROM sys.columns 
                        WHERE object_id = OBJECT_ID('EmploiDuTemps') 
                          AND name = 'Jour'
                    )
                    BEGIN
                        ALTER TABLE EmploiDuTemps ADD Jour DATE NULL;
                        PRINT 'Colonne Jour ajoutée avec succès';
                    END";
                using (SqlCommand cmd = new SqlCommand(checkJourQuery, conn))
                {
                    cmd.ExecuteNonQuery();
                    Console.WriteLine("Migration de la colonne Jour réussie ou colonne déjà existante.");
                }

                // 3. Mettre à jour la colonne Jour avec DateDebut pour les enregistrements existants
                string updateJourQuery = @"
                    UPDATE EmploiDuTemps 
                    SET Jour = DateDebut 
                    WHERE Jour IS NULL AND DateDebut IS NOT NULL";
                using (SqlCommand cmd = new SqlCommand(updateJourQuery, conn))
                {
                    int rowsAffected = cmd.ExecuteNonQuery();
                    Console.WriteLine($"{rowsAffected} enregistrements mis à jour avec la colonne Jour.");
                }

                // 4. Vérifier et ajouter la colonne Statut dans Salles si elle n'existe pas
                string checkStatutQuery = @"
                    IF NOT EXISTS (
                        SELECT 1 
                        FROM sys.columns 
                        WHERE object_id = OBJECT_ID('Salles') 
                          AND name = 'Statut'
                    )
                    BEGIN
                        ALTER TABLE Salles ADD Statut NVARCHAR(20) DEFAULT 'disponible' NOT NULL;
                        PRINT 'Colonne Statut ajoutée avec succès dans Salles';
                    END";
                using (SqlCommand cmd = new SqlCommand(checkStatutQuery, conn))
                {
                    cmd.ExecuteNonQuery();
                    Console.WriteLine("Migration de la colonne Statut dans Salles réussie ou colonne déjà existante.");
                }

                // 5. Vérifier et ajouter la contrainte CHECK sur Statut
                string checkConstraintQuery = @"
                    IF NOT EXISTS (
                        SELECT 1 
                        FROM sys.check_constraints 
                        WHERE name = 'CK_Salles_Statut'
                    )
                    BEGIN
                        ALTER TABLE Salles ADD CONSTRAINT CK_Salles_Statut 
                        CHECK (Statut IN ('disponible', 'indisponible', 'maintenance'));
                        PRINT 'Contrainte CK_Salles_Statut ajoutée avec succès';
                    END";
                using (SqlCommand cmd = new SqlCommand(checkConstraintQuery, conn))
                {
                    cmd.ExecuteNonQuery();
                    Console.WriteLine("Migration de la contrainte CK_Salles_Statut réussie ou contrainte déjà existante.");
                }

                // 6. Vérifier et ajouter la colonne TypeCours si elle n'existe pas
                string checkTypeCoursQuery = @"
                    IF NOT EXISTS (
                        SELECT 1 
                        FROM sys.columns 
                        WHERE object_id = OBJECT_ID('EmploiDuTemps') 
                          AND name = 'TypeCours'
                    )
                    BEGIN
                        ALTER TABLE EmploiDuTemps ADD TypeCours NVARCHAR(50) DEFAULT 'Cours' NOT NULL;
                        PRINT 'Colonne TypeCours ajoutée avec succès';
                    END";
                using (SqlCommand cmd = new SqlCommand(checkTypeCoursQuery, conn))
                {
                    cmd.ExecuteNonQuery();
                    Console.WriteLine("Migration de la colonne TypeCours réussie ou colonne déjà existante.");
                }

                // 7. Vérifier et ajouter la colonne JourDeLaSemaine si elle n'existe pas
                string checkJourDeLaSemaineQuery = @"
                    IF NOT EXISTS (
                        SELECT 1 
                        FROM sys.columns 
                        WHERE object_id = OBJECT_ID('EmploiDuTemps') 
                          AND name = 'JourDeLaSemaine'
                    )
                    BEGIN
                        ALTER TABLE EmploiDuTemps ADD JourDeLaSemaine INT NULL;
                        PRINT 'Colonne JourDeLaSemaine ajoutée avec succès';
                    END";
                using (SqlCommand cmd = new SqlCommand(checkJourDeLaSemaineQuery, conn))
                {
                    cmd.ExecuteNonQuery();
                    Console.WriteLine("Migration de la colonne JourDeLaSemaine réussie ou colonne déjà existante.");
                }

                // 8. Mettre à jour JourDeLaSemaine à partir de Jour pour les enregistrements existants
                string updateJourDeLaSemaineQuery = @"
                    UPDATE EmploiDuTemps 
                    SET JourDeLaSemaine = DATEPART(dw, Jour) 
                    WHERE JourDeLaSemaine IS NULL AND Jour IS NOT NULL";
                using (SqlCommand cmd = new SqlCommand(updateJourDeLaSemaineQuery, conn))
                {
                    int rowsAffected = cmd.ExecuteNonQuery();
                    Console.WriteLine($"{rowsAffected} enregistrements mis à jour avec JourDeLaSemaine.");
                }
            }
        }
        else
        {
            Console.WriteLine("⚠️ Chaîne de connexion non trouvée dans appsettings.json");
        }
    }

    // ─── MISE À JOUR INITIALE DES STATUTS DES SALLES ──────────────────────
    Console.WriteLine("=== MISE À JOUR INITIALE DES STATUTS DES SALLES ===");
    using (var scope = app.Services.CreateScope())
    {
        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        using (var salleRepo = new SalleRepository(configuration))
        {
            // Mettre à jour les statuts pour aujourd'hui et demain
            var today = DateTime.Today;
            salleRepo.UpdateAllSallesStatus(today);
            salleRepo.UpdateAllSallesStatus(today.AddDays(1));

            Console.WriteLine($"✅ Statuts des salles mis à jour initialement pour {today:yyyy-MM-dd}");
        }
    }

    Console.WriteLine("=== DÉMARRAGE DU SERVEUR ===");
}
catch (Exception ex)
{
    Console.WriteLine($"ERREUR lors de la vérification/migration au démarrage: {ex.Message}");
    Console.WriteLine(ex.StackTrace);
}

app.Run();