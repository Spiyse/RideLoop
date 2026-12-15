<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RideLoopSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('pilsetas')->insert([
            ['nosaukums' => 'Cēsis'],
            ['nosaukums' => 'Valmiera'],
            ['nosaukums' => 'Rīga'],
        ]);

        DB::table('nomas_punkti')->insert([
            ['pilseta_id' => 1, 'nosaukums' => 'Cēsis Centrs',      'adrese' => 'Rīgas iela 1'],
            ['pilseta_id' => 1, 'nosaukums' => 'Cēsis Stacija',     'adrese' => 'Stacijas laukums 2'],
            ['pilseta_id' => 2, 'nosaukums' => 'Valmiera Centrs',   'adrese' => 'Rīgas iela 10'],
            ['pilseta_id' => 3, 'nosaukums' => 'Rīga Vecrīga',      'adrese' => 'Kaļķu iela 5'],
            ['pilseta_id' => 3, 'nosaukums' => 'Rīga Centrālā st.', 'adrese' => 'Stacijas laukums 1'],
        ]);

        $klienti = [
            ['name' => 'Anna Bērziņa',  'email' => 'anna@example.com'],
            ['name' => 'Jānis Kalniņš', 'email' => 'janis@example.com'],
            ['name' => 'Līga Ozola',    'email' => 'liga@example.com'],
            ['name' => 'Mārtiņš Liepa', 'email' => 'martins@example.com'],
            ['name' => 'Elīna Kļaviņa', 'email' => 'elina@example.com'],
        ];
        foreach ($klienti as $k) {
            User::create([...$k, 'password' => bcrypt('password')]);
        }

        $darbinieks = User::create(['name' => 'Darbinieks', 'email' => 'admin@example.com', 'password' => bcrypt('password')]);
        $darbinieks->forceFill(['is_admin' => true])->save();

        DB::table('velosipedi')->insert([
            ['kods' => 'RL-001', 'statuss' => 'neaktivs', 'punkts_id' => 1],
            ['kods' => 'RL-002', 'statuss' => 'aktivs', 'punkts_id' => 1],
            ['kods' => 'RL-003', 'statuss' => 'aktivs', 'punkts_id' => 2],
            ['kods' => 'RL-004', 'statuss' => 'apkope', 'punkts_id' => 2],
            ['kods' => 'RL-005', 'statuss' => 'aktivs', 'punkts_id' => 3],
            ['kods' => 'RL-006', 'statuss' => 'aktivs', 'punkts_id' => 3],
            ['kods' => 'RL-007', 'statuss' => 'aktivs', 'punkts_id' => 4],
            ['kods' => 'RL-008', 'statuss' => 'aktivs', 'punkts_id' => 5],
        ]);

        DB::table('rezervacijas')->insert([
            ['user_id' => 1, 'velosipeds_id' => 1, 'sakuma_punkts_id' => 1, 'beigu_punkts_id' => 1,    'planotais_beigu_punkts_id' => 1, 'statuss' => 'pabeigta', 'sakums' => '2026-12-01 10:00', 'beigas' => '2026-12-01 12:00'],
            ['user_id' => 2, 'velosipeds_id' => 3, 'sakuma_punkts_id' => 2, 'beigu_punkts_id' => 3,    'planotais_beigu_punkts_id' => 3, 'statuss' => 'pabeigta', 'sakums' => '2026-12-02 09:00', 'beigas' => '2026-12-02 15:00'],
            ['user_id' => 3, 'velosipeds_id' => 7, 'sakuma_punkts_id' => 4, 'beigu_punkts_id' => 4,    'planotais_beigu_punkts_id' => 4, 'statuss' => 'pabeigta', 'sakums' => '2026-12-03 14:00', 'beigas' => '2026-12-03 16:00'],
            ['user_id' => 1, 'velosipeds_id' => 5, 'sakuma_punkts_id' => 3, 'beigu_punkts_id' => null, 'planotais_beigu_punkts_id' => 3, 'statuss' => 'rezerveta', 'sakums' => '2026-12-10 18:00', 'beigas' => '2026-12-10 21:00'],
            ['user_id' => 4, 'velosipeds_id' => 2, 'sakuma_punkts_id' => 1, 'beigu_punkts_id' => null, 'planotais_beigu_punkts_id' => 1, 'statuss' => 'rezerveta', 'sakums' => '2026-12-12 10:00', 'beigas' => '2026-12-12 13:00'],
            ['user_id' => 5, 'velosipeds_id' => 8, 'sakuma_punkts_id' => 5, 'beigu_punkts_id' => null, 'planotais_beigu_punkts_id' => 5, 'statuss' => 'rezerveta', 'sakums' => '2026-12-13 11:00', 'beigas' => '2026-12-13 12:30'],
        ]);

        DB::table('parvietojumi')->insert([
            ['velosipeds_id' => 3, 'no_punkta_id' => 2, 'uz_punktu_id' => 3, 'laiks' => '2026-12-02 15:30', 'ierasanas_laiks' => '2026-12-02 15:30', 'iemesls' => 'noma', 'rezervacija_id' => 2],
            ['velosipeds_id' => 3, 'no_punkta_id' => 3, 'uz_punktu_id' => 2, 'laiks' => '2026-12-04 08:00', 'ierasanas_laiks' => '2026-12-04 08:00', 'iemesls' => 'parvadajums', 'rezervacija_id' => null],
            ['velosipeds_id' => 6, 'no_punkta_id' => 4, 'uz_punktu_id' => 3, 'laiks' => '2026-12-05 09:00', 'ierasanas_laiks' => '2026-12-05 09:00', 'iemesls' => 'parvadajums', 'rezervacija_id' => null],
        ]);
    }
}
