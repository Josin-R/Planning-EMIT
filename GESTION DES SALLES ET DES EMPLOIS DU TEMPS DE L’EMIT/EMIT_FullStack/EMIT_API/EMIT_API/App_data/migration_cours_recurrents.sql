-- ============================================================
-- MIGRATION : Cours Récurrents par Plage de Dates
-- Exécuter une seule fois sur la base de données EMIT
-- ============================================================

-- 1. Ajouter les nouvelles colonnes
ALTER TABLE EmploiDuTemps
    ADD DateDebut       DATE         NOT NULL DEFAULT GETDATE(),
        DateFin         DATE         NULL,
        JourDeLaSemaine INT          NOT NULL DEFAULT 1;   -- 1=Lun, 2=Mar, 3=Mer, 4=Jeu, 5=Ven

-- 2. Migrer les données existantes depuis l'ancienne colonne "Jour"
--    DATEPART(dw,...) retourne 1=Dim, 2=Lun, ... donc on soustrait 1 et on ajuste
UPDATE EmploiDuTemps
SET DateDebut = CAST(Jour AS DATE),
    DateFin   = NULL,              -- null = cours toujours actif
    JourDeLaSemaine = CASE
        WHEN DATEPART(dw, Jour) = 1 THEN 7   -- Dimanche → on met 7 (non utilisé)
        ELSE DATEPART(dw, Jour) - 1           -- Lun=1, Mar=2, Mer=3, Jeu=4, Ven=5
    END;

-- 3. Vérifier la migration
SELECT Id, Jour, DateDebut, DateFin, JourDeLaSemaine,
       DATENAME(dw, Jour) AS AncienJourNom
FROM EmploiDuTemps
ORDER BY DateDebut;

-- 4. (Optionnel - à faire après vérification) Supprimer l'ancienne colonne Jour
-- ALTER TABLE EmploiDuTemps DROP COLUMN Jour;

-- ============================================================
-- FIN DE LA MIGRATION
-- ============================================================
