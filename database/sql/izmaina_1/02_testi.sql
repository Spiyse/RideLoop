BEGIN;

SELECT 'users' AS tabula, (SELECT count(*) FROM rezerves_kopija_20261214.users) AS pirms, (SELECT count(*) FROM rezerves_kopija_20261214.users k JOIN public.users t USING (id)) AS saglabati
UNION ALL SELECT 'pilsetas',     (SELECT count(*) FROM rezerves_kopija_20261214.pilsetas),     (SELECT count(*) FROM rezerves_kopija_20261214.pilsetas k JOIN public.pilsetas t USING (id))
UNION ALL SELECT 'nomas_punkti', (SELECT count(*) FROM rezerves_kopija_20261214.nomas_punkti), (SELECT count(*) FROM rezerves_kopija_20261214.nomas_punkti k JOIN public.nomas_punkti t USING (id))
UNION ALL SELECT 'velosipedi',   (SELECT count(*) FROM rezerves_kopija_20261214.velosipedi),   (SELECT count(*) FROM rezerves_kopija_20261214.velosipedi k JOIN public.velosipedi t USING (id))
UNION ALL SELECT 'rezervacijas', (SELECT count(*) FROM rezerves_kopija_20261214.rezervacijas), (SELECT count(*) FROM rezerves_kopija_20261214.rezervacijas k JOIN public.rezervacijas t USING (id))
UNION ALL SELECT 'parvietojumi', (SELECT count(*) FROM rezerves_kopija_20261214.parvietojumi), (SELECT count(*) FROM rezerves_kopija_20261214.parvietojumi k JOIN public.parvietojumi t USING (id));

SELECT
  (SELECT count(*) FROM (SELECT id, name, email FROM rezerves_kopija_20261214.users
                         EXCEPT SELECT id, name, email FROM public.users) x) AS klienti_zuduši,
  (SELECT count(*) FROM (SELECT id, user_id, velosipeds_id, sakuma_punkts_id, sakums, beigas FROM rezerves_kopija_20261214.rezervacijas
                         EXCEPT SELECT id, user_id, velosipeds_id, sakuma_punkts_id, sakums, beigas FROM public.rezervacijas) x) AS rezervacijas_zudušas,
  (SELECT count(*) FROM (SELECT id, velosipeds_id, no_punkta_id, uz_punktu_id, laiks FROM rezerves_kopija_20261214.parvietojumi
                         EXCEPT SELECT id, velosipeds_id, no_punkta_id, uz_punktu_id, laiks FROM public.parvietojumi) x) AS parvietojumi_zuduši,
  (SELECT count(*) FROM (SELECT id, kods FROM rezerves_kopija_20261214.velosipedi
                         EXCEPT SELECT id, kods FROM public.velosipedi) x) AS velosipedi_zuduši;

SELECT id, statuss, sakuma_punkts_id, planotais_beigu_punkts_id, beigu_punkts_id FROM rezervacijas ORDER BY id;
SELECT id, velosipeds_id, no_punkta_id, uz_punktu_id, iemesls, rezervacija_id FROM parvietojumi ORDER BY id;

SELECT rezervacija_id, klients, velosipeds, statuss, sakuma_pilseta, beigu_pilseta, starp_pilsetam FROM v_nomas_vesture ORDER BY rezervacija_id;

INSERT INTO rezervacijas (user_id, velosipeds_id, sakuma_punkts_id, planotais_beigu_punkts_id, sakums, beigas)
VALUES (2, 6, 3, 4, '2026-12-20 10:00', '2026-12-20 18:00');

INSERT INTO rezervacijas (user_id, velosipeds_id, sakuma_punkts_id, planotais_beigu_punkts_id, sakums, beigas)
VALUES (3, 6, 3, 3, '2026-12-20 17:00', '2026-12-20 19:00');

INSERT INTO rezervacijas (user_id, velosipeds_id, sakuma_punkts_id, planotais_beigu_punkts_id, sakums, beigas)
VALUES (3, 6, 4, 4, '2026-12-20 18:00', '2026-12-20 20:00');

INSERT INTO rezervacijas (user_id, velosipeds_id, sakuma_punkts_id, planotais_beigu_punkts_id, sakums, beigas, statuss)
VALUES (4, 6, 3, 3, '2026-12-20 11:00', '2026-12-20 12:00', 'atcelta');

SELECT * FROM pieejamie_velosipedi(2, '2026-12-20 12:00', '2026-12-20 14:00');

SELECT * FROM pieejamie_velosipedi(NULL, '2026-12-20 12:00', '2026-12-20 14:00');

UPDATE velosipedi SET statuss = 'transporta', punkts_id = NULL WHERE kods = 'RL-007';
INSERT INTO parvietojumi (velosipeds_id, no_punkta_id, uz_punktu_id, laiks, iemesls)
VALUES (7, 4, 1, '2026-12-14 09:00', 'parvadajums');

UPDATE velosipedi SET punkts_id = NULL WHERE statuss = 'aktivs';

UPDATE rezervacijas SET statuss = 'pabeigta' WHERE velosipeds_id = 6 AND sakums = '2026-12-20 10:00';

SELECT * FROM v_punktu_noslodze ORDER BY pilseta, punkts;

ROLLBACK;
