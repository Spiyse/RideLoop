# Izmaiņa #1: nomas punkti vairākās pilsētās

Datubāze: PostgreSQL (Neon). Visu darīju ar `ALTER TABLE` un datu migrāciju, nevienu tabulu nedzēsu.

Faili:
- `00_rezerves_kopija.sql` - rezerves kopija
- `01_migracija.sql` - izmaiņas un datu migrācija
- `02_testi.sql` - testi
- `02_testi_rezultati.txt` - testu izvads

## Rezerves kopija

Pirms izmaiņām nokopēju visas tabulas atsevišķā shēmā `rezerves_kopija_20261214` (`CREATE TABLE ... AS TABLE ...`). Rindu skaits kopijā sakrita ar oriģinālu: 7 klienti, 3 pilsētas, 5 punkti, 8 velosipēdi, 6 rezervācijas, 3 pārvietojumi.

## Ko mainīju

- **nomas_punkti** - pievienoju `ietilpiba`, `aktivs` un `UNIQUE (pilseta_id, nosaukums)`, lai vienā pilsētā nebūtu divi punkti ar vienādu nosaukumu.
- **velosipedi** - `punkts_id` tagad var būt `NULL`, jo velosipēds, kas ir nomā vai tiek vests uz citu pilsētu, neatrodas nevienā punktā. Pievienoju `CHECK` statusam un `CHECK`, ka `punkts_id` ir `NULL` tikai tad, ja statuss ir `noma` vai `transporta`.
- **rezervacijas** - pievienoju `statuss` (rezerveta, aktiva, pabeigta, atcelta) un `planotais_beigu_punkts_id`, jo klients var paņemt velosipēdu vienā pilsētā un atgriezt citā.
- **parvietojumi** - pievienoju `iemesls` (parvadajums, noma, apkope), `rezervacija_id` un `ierasanas_laiks`, lai būtu redzama visa velosipēda kustības vēsture.

Papildus izveidoju skatus `v_nomas_vesture`, `v_punktu_noslodze` un funkciju `pieejamie_velosipedi(pilseta, no, lidz)` pieejamības pārbaudei.

Dubultrezervāciju aizliedzu ar `EXCLUDE`:

```sql
ALTER TABLE rezervacijas
  ADD CONSTRAINT rezervacijas_bez_parklasanas
  EXCLUDE USING gist (velosipeds_id WITH =, tsrange(sakums, beigas, '[)') WITH &&)
  WHERE (statuss <> 'atcelta');
```

Tas strādā datubāzes līmenī, tāpēc arī tad, ja divi klienti rezervē vienlaicīgi, otrais saņem kļūdu.

## Vecie dati

- RL-001 statuss bija ierakstīts ar kļūdu (`neaktvis`), to pirms `CHECK` pievienošanas izlaboju uz `neaktivs`.
- Rezervācijām ar beigu punktu uzliku statusu `pabeigta`, pārējām `rezerveta`.
- `planotais_beigu_punkts_id` aizpildīju ar beigu punktu vai, ja tā nav, ar sākuma punktu, un tad uzliku `NOT NULL`.
- Vecajiem pārvietojumiem `ierasanas_laiks = laiks`. Pārvietojums Cēsis-Valmiera (RL-003) tika piesaistīts rezervācijai #2, jo sakrita velosipēds, maršruts un laiks.

## Testi

- Visas rindas no rezerves kopijas joprojām ir tabulās (jaunās rezervācijas, kas izveidotas pēc tam, netraucē).
- `EXCEPT` starp kopiju un tabulām atgriež 0 rindas, tātad nekas nav pazudis vai mainījies.
- Rezervācija Valmiera-Rīga izdodas.
- Tā paša velosipēda rezervācija pārklājošā laikā neizdodas.
- Rezervācija uzreiz pēc iepriekšējās beigām izdodas, atcelta rezervācija laiku nebloķē.
- `pieejamie_velosipedi()` neatgriež aizņemtos un neaktīvos velosipēdus.
- Aktīvu velosipēdu bez punkta un pabeigtu nomu bez atgriešanas punkta datubāze neļauj saglabāt.

Testi notiek transakcijā ar `ROLLBACK`, tāpēc testa dati datubāzē nepaliek.

## Secinājumi

PostgreSQL šeit der labi, jo `EXCLUDE` ar `btree_gist` atrisina dubultrezervācijas un vienlaicīgas rezervācijas pašā datubāzē. Vecie dati saglabājās, to pārbaudīju ar rindu skaitu un `EXCEPT` pret kopiju. Vienīgā vērtība, ko apzināti mainīju, ir RL-001 statusa kļūda. Migrāciju var atgriezt (Laravel `down()`), un tā izpildās vienā transakcijā.

Ierobežojums: `pieejamie_velosipedi()` skatās velosipēda pašreizējo punktu, tāpēc nākotnes rezervācijām uz citu pilsētu vēl būtu jāaprēķina, kur velosipēds būs rezervācijas sākumā.
