CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE nomas_punkti
    ADD COLUMN ietilpiba integer NOT NULL DEFAULT 20,
    ADD COLUMN aktivs    boolean NOT NULL DEFAULT true,
    ADD CONSTRAINT nomas_punkti_ietilpiba_check CHECK (ietilpiba > 0),
    ADD CONSTRAINT nomas_punkti_pilseta_nosaukums_unique UNIQUE (pilseta_id, nosaukums);

UPDATE velosipedi SET statuss = 'neaktivs' WHERE statuss = 'neaktvis';

ALTER TABLE velosipedi ALTER COLUMN punkts_id DROP NOT NULL;

ALTER TABLE velosipedi
    ADD CONSTRAINT velosipedi_statuss_check
        CHECK (statuss IN ('aktivs', 'neaktivs', 'apkope', 'noma', 'transporta')),
    ADD CONSTRAINT velosipedi_atrasanas_check
        CHECK ((punkts_id IS NULL) = (statuss IN ('noma', 'transporta')));

ALTER TABLE rezervacijas
    ADD COLUMN statuss varchar(20) NOT NULL DEFAULT 'rezerveta',
    ADD COLUMN planotais_beigu_punkts_id bigint,
    ADD CONSTRAINT rezervacijas_planotais_beigu_punkts_id_foreign
        FOREIGN KEY (planotais_beigu_punkts_id) REFERENCES nomas_punkti (id) ON DELETE RESTRICT;

UPDATE rezervacijas
SET statuss = CASE WHEN beigu_punkts_id IS NOT NULL THEN 'pabeigta' ELSE 'rezerveta' END,
    planotais_beigu_punkts_id = COALESCE(beigu_punkts_id, sakuma_punkts_id);

ALTER TABLE rezervacijas
    ALTER COLUMN planotais_beigu_punkts_id SET NOT NULL,
    ADD CONSTRAINT rezervacijas_statuss_check
        CHECK (statuss IN ('rezerveta', 'aktiva', 'pabeigta', 'atcelta')),
    ADD CONSTRAINT rezervacijas_pabeigta_check
        CHECK (statuss <> 'pabeigta' OR beigu_punkts_id IS NOT NULL),
    ADD CONSTRAINT rezervacijas_bez_parklasanas
        EXCLUDE USING gist (velosipeds_id WITH =, tsrange(sakums, beigas, '[)') WITH &&)
        WHERE (statuss <> 'atcelta');

CREATE INDEX rezervacijas_user_sakums_index ON rezervacijas (user_id, sakums);

ALTER TABLE parvietojumi
    ADD COLUMN iemesls varchar(20) NOT NULL DEFAULT 'parvadajums',
    ADD COLUMN rezervacija_id bigint,
    ADD COLUMN ierasanas_laiks timestamp,
    ADD CONSTRAINT parvietojumi_rezervacija_id_foreign
        FOREIGN KEY (rezervacija_id) REFERENCES rezervacijas (id) ON DELETE RESTRICT,
    ADD CONSTRAINT parvietojumi_iemesls_check
        CHECK (iemesls IN ('parvadajums', 'noma', 'apkope'));

UPDATE parvietojumi SET ierasanas_laiks = laiks;

UPDATE parvietojumi p
SET iemesls = 'noma', rezervacija_id = r.id
FROM rezervacijas r
WHERE r.velosipeds_id    = p.velosipeds_id
  AND r.sakuma_punkts_id = p.no_punkta_id
  AND r.beigu_punkts_id  = p.uz_punktu_id
  AND p.laiks BETWEEN r.sakums AND r.beigas + interval '1 hour';

ALTER TABLE parvietojumi
    ADD CONSTRAINT parvietojumi_noma_check
        CHECK ((iemesls = 'noma') = (rezervacija_id IS NOT NULL)),
    ADD CONSTRAINT parvietojumi_ierasanas_check
        CHECK (ierasanas_laiks IS NULL OR ierasanas_laiks >= laiks);

CREATE INDEX parvietojumi_velosipeds_laiks_index ON parvietojumi (velosipeds_id, laiks);

CREATE VIEW v_nomas_vesture AS
SELECT r.id            AS rezervacija_id,
       u.name          AS klients,
       v.kods          AS velosipeds,
       r.statuss,
       r.sakums,
       r.beigas,
       ps.nosaukums    AS sakuma_pilseta,
       s.nosaukums     AS sakuma_punkts,
       pb.nosaukums    AS beigu_pilseta,
       b.nosaukums     AS beigu_punkts,
       ps.id <> pb.id  AS starp_pilsetam
FROM rezervacijas r
JOIN users        u  ON u.id  = r.user_id
JOIN velosipedi   v  ON v.id  = r.velosipeds_id
JOIN nomas_punkti s  ON s.id  = r.sakuma_punkts_id
JOIN pilsetas     ps ON ps.id = s.pilseta_id
JOIN nomas_punkti b  ON b.id  = COALESCE(r.beigu_punkts_id, r.planotais_beigu_punkts_id)
JOIN pilsetas     pb ON pb.id = b.pilseta_id;

CREATE VIEW v_punktu_noslodze AS
SELECT pl.nosaukums AS pilseta,
       np.nosaukums AS punkts,
       np.ietilpiba,
       count(v.id)                                  AS velosipedi_punkta,
       count(v.id) FILTER (WHERE v.statuss = 'aktivs') AS pieejami
FROM nomas_punkti np
JOIN pilsetas pl ON pl.id = np.pilseta_id
LEFT JOIN velosipedi v ON v.punkts_id = np.id
GROUP BY pl.nosaukums, np.nosaukums, np.ietilpiba;

CREATE FUNCTION pieejamie_velosipedi(p_pilseta_id bigint, p_no timestamp, p_lidz timestamp)
RETURNS TABLE (velosipeds_id bigint, kods varchar, punkts varchar, pilseta varchar)
LANGUAGE sql STABLE AS $$
    SELECT v.id, v.kods, np.nosaukums, pl.nosaukums
    FROM velosipedi v
    JOIN nomas_punkti np ON np.id = v.punkts_id AND np.aktivs
    JOIN pilsetas pl     ON pl.id = np.pilseta_id
    WHERE v.statuss = 'aktivs'
      AND (p_pilseta_id IS NULL OR pl.id = p_pilseta_id)
      AND NOT EXISTS (
          SELECT 1 FROM rezervacijas r
          WHERE r.velosipeds_id = v.id
            AND r.statuss <> 'atcelta'
            AND tsrange(r.sakums, r.beigas, '[)') && tsrange(p_no, p_lidz, '[)')
      )
    ORDER BY pl.nosaukums, np.nosaukums, v.kods
$$;
