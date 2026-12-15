<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(file_get_contents(database_path('sql/izmaina_1/01_migracija.sql')));
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DROP FUNCTION IF EXISTS pieejamie_velosipedi(bigint, timestamp, timestamp);
            DROP VIEW IF EXISTS v_punktu_noslodze;
            DROP VIEW IF EXISTS v_nomas_vesture;

            DROP INDEX IF EXISTS parvietojumi_velosipeds_laiks_index;
            ALTER TABLE parvietojumi
                DROP CONSTRAINT parvietojumi_ierasanas_check,
                DROP CONSTRAINT parvietojumi_noma_check,
                DROP CONSTRAINT parvietojumi_iemesls_check,
                DROP CONSTRAINT parvietojumi_rezervacija_id_foreign,
                DROP COLUMN ierasanas_laiks,
                DROP COLUMN rezervacija_id,
                DROP COLUMN iemesls;

            DROP INDEX IF EXISTS rezervacijas_user_sakums_index;
            ALTER TABLE rezervacijas
                DROP CONSTRAINT rezervacijas_bez_parklasanas,
                DROP CONSTRAINT rezervacijas_pabeigta_check,
                DROP CONSTRAINT rezervacijas_statuss_check,
                DROP CONSTRAINT rezervacijas_planotais_beigu_punkts_id_foreign,
                DROP COLUMN planotais_beigu_punkts_id,
                DROP COLUMN statuss;

            ALTER TABLE velosipedi
                DROP CONSTRAINT velosipedi_atrasanas_check,
                DROP CONSTRAINT velosipedi_statuss_check,
                ALTER COLUMN punkts_id SET NOT NULL;

            ALTER TABLE nomas_punkti
                DROP CONSTRAINT nomas_punkti_pilseta_nosaukums_unique,
                DROP CONSTRAINT nomas_punkti_ietilpiba_check,
                DROP COLUMN aktivs,
                DROP COLUMN ietilpiba;
        SQL);
    }
};
