# Chamonix'n olosuhteet

Suomenkielinen yhteenveto Chamonix'n ja Courmayeurin lumivyöryriskistä, säästä, tuulesta ja lumesta. Riski tulee kolmesta bulletiinista: Ranskan (Météo-France), Italian (Valle d'Aosta, AINEVA) ja Sveitsin (SLF).

Sivu: https://aku-aspila.github.io/chamonix-olosuhteet/

Englanniksi: https://aku-aspila.github.io/chamonix-olosuhteet/?lang=en

**Tämä on projekti, ei virallinen bulletiini.** Tarkista aina alkuperäiset bulletiinit ja olosuhteet paikan päällä.

## Tiedostot

| Tiedosto | Sisältö |
|---|---|
| `olosuhteet.json` | Riski, asemat, sää, lumi, webcamit ja tekstit. Yleensä muutat vain tätä. |
| `historia.json` | Tuuli, lämpötila, lumi ja lumen pinta: 24 tuntia tunneittain ja 14 päivää päiväarvoina. |
| `index.html` | Sivun ulkoasu ja toiminta. |
| `kartta3d.js` | 3D-tilannekuva ja sen tasot. Kun muutat tätä, kasvata numeroa `index.html`-tiedoston kohdassa `kartta3d.js?v=14`, muuten selaimet käyttävät hetken vanhaa versiota. |
| `alueet.json` | Bulletiinialueiden rajat 3D-kuvaa varten. Ei muutu päivittäin. |
| `asemakartta.jpg` | Vanha asemakartta. Sivu ei enää käytä sitä. |

## Päivitys

1. Avaa `olosuhteet.json` GitHubissa ja valitse kynä (Edit).
2. Päivitä arvot ja päivämäärät. Päivitä samalla `historia.json`, jotta kuvaajat eivät jää vanhoiksi. Kellonajat ovat Chamonix'n aikaa muodossa `2026-12-23T08:00`.
3. Paina Commit changes. Sivu päivittyy yleensä muutamassa minuutissa.
4. Avaa sivu ja tarkista, ettei siinä ole punaista virheilmoitusta.

Muista nämä:

- **`asemat_paivitetty`** on mittausten kellonaika, ei tallennushetki.
- **Sääennusteessa on neljä arvoa:** yö, aamu, iltapäivä ja ilta. Kopioi ne bulletiinin taulukosta samassa järjestyksessä.
- **Tuulen suunta** on se, mistä tuulee (`NW` = luoteesta). Sivu kääntää nuolen itse. Tyynellä `suunta` on `null` ja `tuuli` on `0`.
- **Centro Funzionalen luvut:** kellonajat ovat UTC-aikaa (talvella lisää tunti) ja tuuli on m/s (kerro 3,6:lla).
- **Helbronner:** käytä vain kohtaa "Dettagli meteo". Sivun yläosan sääteksti ja ennuste ovat OpenWeatherin.
- **Lavancher Vento (2876 m)** näytti 23.12.2026 koko vuorokauden nollaa. Älä käytä sitä, jos lukema ei muutu.
- **Lähteet** näkyvät jokaisen osion lopussa. Muuta ne kohdista `lahteet`, `lahde` ja `linkki`. Jos vaihdat tiedon lähdettä, vaihda myös linkki.
- **Puuttuva mittaus:** merkitse `nyt` ja `vrk` arvoksi `null`. Älä jätä vanhaa lukua.
- **Asemat** ovat maittain: Ranska, Italia, Sveitsi. `lat` ja `lon` ovat paikka 3D-kuvassa. `"paa": true` näkyy asemataulukossa heti, muut napista "Näytä kaikki".
- **Webcamit:** kamera näkyy 3D-kuvassa, kun sillä on `lat` ja `lon`. `lyhyt` on kartalla näkyvä nimi. Jos kameralla on `upotus`, se aukeaa sivun päälle ylläpitäjän omassa katselimessa. Käytä sitä vain, kun ylläpitäjä sallii upotuksen (Panomax, Roundshot). chamonix.comin kamerat pidetään linkkeinä, koska sen käyttöehdot kieltävät sivujen kehystämisen ja kuvien käytön ilman lupaa.
- **`saa.tulevat`** on seuraavien päivien nollaraja ja sää. Jos nollarajaa ei ole annettu, kirjoita `null`.
- **`bulletiinit`** sisältää järjestyksessä Ranskan, Italian ja Sveitsin. Päivitä jokaisen `laadittu` ja `koskee` erikseen. Italian `raja_m` on `null`, kun bulletiini rajaa riskin metsänrajaan. Jos raja on metreinä, kirjoita se molempiin: `"raja": "2300 m"`, `"raja_m": 2300`.
- **`tyyppi`** (ongelmassa) valitsee EAWS:n vakiokuvakkeen: `new_snow`, `wind_slab`, `persistent_weak_layers`, `wet_snow` tai `gliding_snow`. Kuvake ladataan osoitteesta avalanches.org. **`korkeus`** piirtää vuorikuvakkeen: `ala` ja `yla` metreinä (tai `"metsänraja"`) ja `teksti` kuvan alle.
- **`ilmansuunnat`** piirtää ruusukkeen. Jätä kohta pois, jos bulletiini ei anna ilmansuuntia.
- **AINEVAn sivu näyttää julkaisuajan selaimesi aikavyöhykkeessä.** Muunna se Chamonix'n ajaksi.
- **`historia`** on kunkin bulletiinin kolme edellistä päivää. Kun vaihdat päivän, siirrä eilinen `historia`-listan loppuun ja poista vanhin.
- **`seuraava_paiva`:** jos ennusteen luku tai raja puuttuu, kirjoita `null`. Sivulla lukee silloin (puuttuu). Kun uusi bulletiini tulee, täytä `ylla`, `alla` ja `raja`.
- **`riskin_kehitys`** ja **`yhteista`** ovat omia tiivistelmiäsi. Päivitä ne aina, kun riski muuttuu.
- **`tarkeaa_tanaan`** on suluille ja varoituksille. Tyhjä lista on `[]`.

## Historia: 24 tuntia ja 14 päivää

`historia.json` sisältää asemittain kaksi sarjaa. Asemat yhdistetään `olosuhteet.json`-tiedoston asemiin kentällä `id`.

- **`h`** on viimeiset 24 tuntia tunneittain: `t` ilma °C, `ff` keskituuli km/h, `fx` puuska km/h, `dd` suunta asteina, `ts` lumen pinta °C. Sarja alkaa ajasta `tunnit.alku_utc` (UTC).
- **`d`** on 14 päivää päiväarvoina (Chamonix'n vuorokausi): `tn` ja `tx` ilman alin ja ylin, `ff` keskituuli, `fx` kovin puuska, `dd` vallitseva suunta, `hs` lumensyvyys cm, `hn` uusi lumi cm, `sn` ja `sx` lumen pinnan alin ja ylin. Ensimmäinen päivä on `paivat.alku`.
- Puuttuva arvo on `null`. `oletus` on kuvaajissa aluksi näkyvät asemat.

Mistä luvut saa:

- **Ranska:** Météo-Francen avoin tuntidata, Haute-Savoie: `https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/HOR/H_74_latest-2025-2026.csv.gz` (18 Mt, päivittyy aamuisin). Tuuli on m/s (kerro 3,6:lla), aika UTC. Asemat: 74056006 Aiguille du Midi, 74056421 Couvercle, 74056405 Aiguilles Rouges, 74056005 Le Tour, 74056001 Chamonix (Les Praz), 74290003 Vallorcine, 74056416 Lognan, 74056417 La Flégère.
- **Sveitsi, SLF:** viimeiset 7 päivää: `https://measurement-api.slf.ch/public/api/imis/station/FOU2/measurements?period_in_days=7`. Vanhemmat: `https://measurement-data.slf.ch/imis/data/by_station/FOU2.csv`. Asemat: FOU1, FOU2, BOV1, BOV2, FNH1, FNH2. Tuuli on m/s.
- **Sveitsi, MeteoSwiss:** `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/gsb/ogd-smn_gsb_h_recent.csv`.
- **Italia:** Centro Funzionalen asemasivu, jakso "Ultimi 30 giorni". Puuskia ei ole. Tuuli on m/s ja aika UTC.

Tarkista ennen tallennusta:

- Italian harjanneasemien tuulimittari voi jäätyä ja näyttää nollaa päiväkausia. Merkitse ne `null`.
- Lumensyvyydessä on joskus yksittäisiä virhelukemia (esim. Lavancher 440 cm). Merkitse ne `null`.
- Pré-de-Bardin lumianturi hyppii, joten sitä ei käytetä.

## 3D-tilannekuva

- Riskin väri lasketaan korkeusmallista: kunkin maan bulletiinin riski rajan ylä- ja alapuolella. Väri ei kerro yksittäisen rinteen turvallisuudesta.
- **Ydinalue:** riskitasolla voimakas väri merkitsee rinteet, jotka ovat bulletiinin nimeämissä ilmansuunnissa (`ongelmat[].ilmansuunnat`), riskirajan yläpuolella ja korkeusmallin mukaan yli 30° jyrkkiä. Muu maasto on haalea. Jos bulletiini ei nimeä ilmansuuntia, kaikki suunnat lasketaan mukaan. Korkeusmallin ruutu on noin 25–50 m, joten pienet muodot eivät näy.
- **Aikajana:** kartan alla oleva liuku vaihtaa päivää. Tuuli, lämpötila ja lumi tulevat tiedoston `historia.json` päiväarvoista ja riski bulletiinien kohdasta `historia`. Menneiltä päiviltä riski näkyy vain korkeuden mukaan.
- Tuulinuolet makaavat maaston pinnalla ja näyttävät, minne tuuli puhaltaa.
- Jokaisella tasolla on oma väriasteikko ja selite. Asteikot ovat tiedoston `kartta3d.js` kohdassa `ASTEIKOT`. Pohjakartta on harmaa, jotta värit tarkoittavat vain mittauksia.
- Tason voi valita osoitteessa: `?taso=tuuli` (riski, tuuli, lampo, lumi, webcam, leikkaus).
- Jos 3D ei aukea, sivu näyttää leikkauskuvan.
- Italian metsänraja on arvioitu välille 1900–2200 m (`METSA` tiedostossa `kartta3d.js`).

## Kaksi kieltä

Lukija vaihtaa kielen sivun yläreunasta. Tekstit kirjoitetaan `olosuhteet.json`-tiedostoon molemmilla kielillä:

```json
"tulkinta": { "fi": "Tuuli voimistuu.", "en": "The wind is picking up." }
```

- Luvut, päivät ja ilmansuunnat ovat tiedostossa vain kerran, joten ne ovat aina samat molemmilla kielillä.
- Päivitä molemmat tekstit yhtä aikaa. Muuten englanninkieliseen versioon jää vanha teksti.
- Jos `en` puuttuu, englanninkielinen sivu näyttää suomenkielisen tekstin ja kertoo siitä lukijalle.
- Otsikot ja muut kiinteät tekstit ovat `index.html`-tiedostossa muodossa `K("suomi","englanti")`.

## Sivun kolme osaa

Sivu on jaettu osiin Yhteenveto, Lumivyöryt ja Sää. Jokaisessa osassa on ensin data ja lopuksi AI-tulkinta.

- **`tulkinnat`** sisältää AI-tulkinnat: `yhteenveto`, `lumivyoryt` ja `saa` ovat kappalelistoja, ja `laadittu` on kirjoitushetki. Päivitä ne aina, kun data muuttuu. Jos jokin lista puuttuu, sen osan AI-tulkintaa ei näytetä.
- **`saa.maat`** on sääkortti maittain: `teksti`, `arvot` (neljä kohtaa aina samassa järjestyksessä: tuuli ylhäällä, nollaraja, lämpötila ylhäällä, uusi lumi; kussakin `arvo` ja tarkenne `lisa`, puuttuva on `null`), `huomenna`, `lahde`, `linkki` ja `laadittu`. Lähteet: Ranska Météo-Francen bulletiini, Italia [Centro Funzionalen sääbulletiini](https://cf.regione.vda.it/it/bollettino-meteo), Sveitsi SLF:n bulletiinin kohdat `weatherForecast` ja `weatherReview` (koneluettava tiedosto alla).

## Windyn ennustekartta

Sää-osassa on Windyn oma upotus (`embed.windy.com`). Se ladataan vasta, kun lukija avaa sen. Paikka, zoomaus ja tasot ovat `index.html`-tiedoston funktiossa `windy`.

## Tiivistelmä sivun alussa

Osio "Lyhyesti" lasketaan samasta datasta kuin muu sivu, joten sitä ei päivitetä erikseen. Johdantolause on `yhteista`. Tuulikortti näyttää kolme tuulisinta asemaa yli 2400 metrissä, ja lumikortti asemat Couvercle, Mont de la Saxe ja Glacier de l'Evole.

## Vanhentuneet tiedot

Sivu varoittaa lukijaa itse, kun

- asematiedot ovat vähintään 12 tuntia vanhoja
- uusi bulletiini on yleensä jo julkaistu (`uusi_yleensa_klo`: Ranska 16.30, Sveitsi 17.15, Italia 17.30)
- bulletiinin päivä on ohi.

## Koneluettavat bulletiinit

Samat tiedot JSON-muodossa. Vaihda päivä osoitteeseen.

- Italia, alue `IT-23-AO-14` (Val Ferret): `https://static.avalanche.report/eaws_bulletins/2026-12-23/2026-12-23-IT-23.json`
- Ranska, alue `FR-03` (Mont-Blanc): `https://static.avalanche.report/eaws_bulletins/2026-12-23/2026-12-23-FR.json`
- Sveitsi, alue `CH-4113` (Val d'Entremont–Val Ferret): `https://static.avalanche.report/eaws_bulletins/2026-12-23/2026-12-23-CH.json`

## Lähteet

- [Météo-Francen lumivyörybulletiini, Mont-Blanc](https://skitour.fr/neige/bera_03.pdf) (skitour.fr:n kopio)
- [Sama bulletiini Chamonix'n matkailutoimiston sivulla](https://www.chamonix.com/bulletin-avalanche)
- [La Chamoniarde, Fil info](https://www.chamoniarde.com/montagne/fil-info?activity=toutes&id=)
- [Valle d'Aostan lumivyörybulletiini, AINEVA](https://bollettini.aineva.it/bulletin/latest?region=IT-23-AO-14&lang=it): © Regione Autonoma Valle d'Aosta, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fi), suomennettu ja lyhennetty
- Punta Helbronner: [Skyway Monte Bianco](https://www.montebianco.com/it/webcam-e-meteo), kohta "Dettagli meteo"
- [Mont de la Saxe](https://presidi2.regione.vda.it/str_dataview_station/1200) ja [Dolonne](https://presidi2.regione.vda.it/str_dataview_station/3110): Centro Funzionale Valle d'Aosta
- [Météo-France, avoin tuntidata](https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-horaires), Licence Ouverte 2.0
- [Météo60, asemien mittaukset](https://www.meteo60.fr/stations-releves/station-jour): Midi, Aiguilles Rouges ja Les Praz
- Sveitsin bulletiini ja IMIS-asemat: [WSL Institute for Snow and Avalanche Research SLF](https://whiterisk.ch/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fi)
- Col du Grand St-Bernard: [MeteoSwiss](https://data.geo.admin.ch/ch.meteoschweiz.messwerte-aktuell/VQHA80.csv)
- Seuraavat päivät: [Chamonix-Meteo](https://chamonix-meteo.com) ja [meteo-chamonix.org](https://meteo-chamonix.org)
- Riskihistoria ja aluerajat: [avalanche.report](https://avalanche.report/), tiedostot kohdassa Koneluettavat bulletiinit
- 3D-kartta: [MapLibre GL JS](https://maplibre.org), korkeusmalli [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), pohjakartta © OpenTopoMap (CC-BY-SA), © OpenStreetMap contributors
