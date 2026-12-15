CREATE SCHEMA rezerves_kopija_20261214;

CREATE TABLE rezerves_kopija_20261214.users        AS TABLE public.users;
CREATE TABLE rezerves_kopija_20261214.pilsetas     AS TABLE public.pilsetas;
CREATE TABLE rezerves_kopija_20261214.nomas_punkti AS TABLE public.nomas_punkti;
CREATE TABLE rezerves_kopija_20261214.velosipedi   AS TABLE public.velosipedi;
CREATE TABLE rezerves_kopija_20261214.rezervacijas AS TABLE public.rezervacijas;
CREATE TABLE rezerves_kopija_20261214.parvietojumi AS TABLE public.parvietojumi;

SELECT 'users' AS tabula, (SELECT count(*) FROM public.users) AS originals, (SELECT count(*) FROM rezerves_kopija_20261214.users) AS kopija
UNION ALL SELECT 'pilsetas',     (SELECT count(*) FROM public.pilsetas),     (SELECT count(*) FROM rezerves_kopija_20261214.pilsetas)
UNION ALL SELECT 'nomas_punkti', (SELECT count(*) FROM public.nomas_punkti), (SELECT count(*) FROM rezerves_kopija_20261214.nomas_punkti)
UNION ALL SELECT 'velosipedi',   (SELECT count(*) FROM public.velosipedi),   (SELECT count(*) FROM rezerves_kopija_20261214.velosipedi)
UNION ALL SELECT 'rezervacijas', (SELECT count(*) FROM public.rezervacijas), (SELECT count(*) FROM rezerves_kopija_20261214.rezervacijas)
UNION ALL SELECT 'parvietojumi', (SELECT count(*) FROM public.parvietojumi), (SELECT count(*) FROM rezerves_kopija_20261214.parvietojumi);
