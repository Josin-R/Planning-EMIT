// Program.cs
using EMIT_API.Models.Repositories;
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

// CORRECTION DES MOTS DE PASSE ET MIGRATIONS AU DÉMARRAGE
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

        // MIGRATION DE LA BASE DE DONNÉES
        Console.WriteLine("=== MIGRATION DE LA BASE DE DONNÉES ===");
        string connectionString = configuration.GetConnectionString("DefaultConnection") ?? "";
        using (SqlConnection conn = new SqlConnection(connectionString))
        {
            conn.Open();
            string checkQuery = @"
                IF NOT EXISTS (
                    SELECT 1 
                    FROM sys.columns 
                    WHERE object_id = OBJECT_ID('EmploiDuTemps') 
                      AND name = 'Session'
                )
                BEGIN
                    ALTER TABLE EmploiDuTemps ADD Session NVARCHAR(50) NULL;
                END";
            using (SqlCommand cmd = new SqlCommand(checkQuery, conn))
            {
                cmd.ExecuteNonQuery();
                Console.WriteLine("Migration de la colonne Session réussie ou colonne déjà existante.");
            }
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