// Controllers/GroupeController.cs
using EMIT_API.Models.Database;
using EMIT_API.Models.DTOs;
using EMIT_API.Models.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GroupeController : ControllerBase
    {
        private readonly IGroupeRepository _repository;

        public GroupeController(IGroupeRepository repository)
        {
            _repository = repository;
        }

        // GET: api/Groupe - Rendre PUBLIC pour les étudiants
        [HttpGet]
        [AllowAnonymous]
        public IActionResult GetAll()
        {
            try
            {
                var groupes = _repository.GetAll();

                // Ne pas modifier les données, on garde Filiere, Parcours, Niveau
                return Ok(ApiResponse<List<Groupe>>.Ok(groupes));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        // GET: api/Groupe/{id} - Protégé (seulement scolarité et enseignant)
        [HttpGet("{id}")]
        [Authorize(Roles = "scolarite,enseignant")]
        public IActionResult GetById(int id)
        {
            try
            {
                var groupe = _repository.GetById(id);
                if (groupe == null)
                    return Ok(ApiResponse<object>.Error("Groupe non trouvé"));
                return Ok(ApiResponse<Groupe>.Ok(groupe));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        // POST: api/Groupe - Protégé (seulement scolarité)
        [HttpPost]
        [Authorize(Roles = "scolarite")]
        public IActionResult Create([FromBody] GroupeCreateDto groupeDto)
        {
            try
            {
                if (groupeDto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                if (string.IsNullOrEmpty(groupeDto.Niveau))
                    return Ok(ApiResponse<object>.Error("Le niveau est requis"));

                if (string.IsNullOrEmpty(groupeDto.Parcours))
                    return Ok(ApiResponse<object>.Error("Le parcours est requis"));

                if (string.IsNullOrEmpty(groupeDto.Filiere))
                    return Ok(ApiResponse<object>.Error("La filière est requise"));

                if (string.IsNullOrEmpty(groupeDto.SignificationParcours))
                    return Ok(ApiResponse<object>.Error("La signification du parcours est requise"));

                var groupe = new Groupe
                {
                    Niveau = groupeDto.Niveau,
                    Parcours = groupeDto.Parcours,
                    Filiere = groupeDto.Filiere,
                    Effectif = groupeDto.Effectif ?? 0,
                    SignificationParcours = groupeDto.SignificationParcours
                };

                int id = _repository.Add(groupe);
                if (id > 0)
                {
                    var created = _repository.GetById(id);
                    return Ok(ApiResponse<Groupe>.Ok(created, "Groupe créé avec succès"));
                }
                return Ok(ApiResponse<object>.Error("Erreur lors de la création"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        // PUT: api/Groupe/{id} - Protégé (seulement scolarité)
        [HttpPut("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Update(int id, [FromBody] GroupeUpdateDto groupeDto)
        {
            try
            {
                if (groupeDto == null)
                    return Ok(ApiResponse<object>.Error("Données invalides"));

                var existing = _repository.GetById(id);
                if (existing == null)
                    return Ok(ApiResponse<object>.Error("Groupe non trouvé"));

                existing.Niveau = groupeDto.Niveau ?? existing.Niveau;
                existing.Parcours = groupeDto.Parcours ?? existing.Parcours;
                existing.Filiere = groupeDto.Filiere ?? existing.Filiere;
                existing.Effectif = groupeDto.Effectif ?? existing.Effectif;
                existing.SignificationParcours = groupeDto.SignificationParcours ?? existing.SignificationParcours;

                int result = _repository.Update(existing);
                if (result > 0)
                {
                    var updated = _repository.GetById(id);
                    return Ok(ApiResponse<Groupe>.Ok(updated, "Groupe modifié avec succès"));
                }
                return Ok(ApiResponse<object>.Error("Erreur lors de la modification"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }

        // DELETE: api/Groupe/{id} - Protégé (seulement scolarité)
        [HttpDelete("{id}")]
        [Authorize(Roles = "scolarite")]
        public IActionResult Delete(int id)
        {
            try
            {
                var existing = _repository.GetById(id);
                if (existing == null)
                    return Ok(ApiResponse<object>.Error("Groupe non trouvé"));

                int result = _repository.Delete(id);
                if (result > 0)
                    return Ok(ApiResponse<object>.Ok(null, "Groupe supprimé avec succès"));
                return Ok(ApiResponse<object>.Error("Erreur lors de la suppression"));
            }
            catch (Exception ex)
            {
                return Ok(ApiResponse<object>.Error($"Erreur: {ex.Message}"));
            }
        }
    }

    // DTOs
    public class GroupeCreateDto
    {
        public string? Niveau { get; set; }
        public string? Parcours { get; set; }
        public string? Filiere { get; set; }
        public int? Effectif { get; set; }
        public string? SignificationParcours { get; set; }
    }

    public class GroupeUpdateDto
    {
        public string? Niveau { get; set; }
        public string? Parcours { get; set; }
        public string? Filiere { get; set; }
        public int? Effectif { get; set; }
        public string? SignificationParcours { get; set; }
    }
}