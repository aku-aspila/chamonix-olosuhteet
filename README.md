# Chamonix'n olosuhteet

Suomenkielinen yhteenveto Chamonix'n ja Courmayeurin lumivyöryriskistä, säästä, tuulesta ja lumesta. Riski tulee kolmesta bulletiinista: Ranskan (Météo-France), Italian (Valle d'Aosta, AINEVA) ja Sveitsin (SLF).

Sivu: https://aku-aspila.github.io/chamonix-olosuhteet/

Englanniksi: https://aku-aspila.github.io/chamonix-olosuhteet/?lang=en

**Tämä on projekti, ei virallinen bulletiini.** Tarkista aina alkuperäiset bulletiinit ja olosuhteet paikan päällä.

## Tiedostot

| Tiedosto | Sisältö |
|---|---|
| `olosuhteet.json` | Riski, asemat, sää, lumi, webcamit ja tekstit. Yleensä muutat vain tätä. |
| `historia.json` | Tuuli, lämpötila, lumi ja lumen pinta: 24 tuntia tunneittain ja 14 päivää päiväarvoina. Lisäksi lumen sisäiset lämpötilat ja kohta `paivittain` (uusi lumi ja taivas päivä päivältä). |
| `index.html` | Sivun ulkoasu ja toiminta. |
| `kartta3d.js` | 3D-tilannekuva ja sen tasot. Kun muutat tätä, kasvata numeroa `index.html`-tiedoston kohdassa `kartta3d.js?v=16`, muuten selaimet käyttävät hetken vanhaa versiota. |
| `alueet.json` | Bulletiinialueiden rajat 3D-kuvaa varten. Ei muutu päivittäin. |
| `asemakartta.jpg` | Vanha asemakartta. Sivu ei enää käytä sitä. |

## Päivitys

1. Avaa `olosuhteet.json` GitHubissa ja valitse kynä (Edit).
2. Päivitä arvot ja päivämäärät. Päivitä samalla `historia.json`, jotta kuvaajat eivät jää vanhoiksi. Kellonajat ovat Chamonix'n aikaa muodossa `2026-12-23T08:00`.
3. Paina Commit changes. Sivu päivittyy yleensä muutamassa minuutissa.
4. Avaa sivu ja tarkista, ettei siinä ole punaista virheilmoitusta.

Muista nämä:

- **`asemat_paivitetty`** on mittausten kellonaika, ei tallennushetki.
- **`paivitysajat`** kertoo jokaisen osion päivitysajan, ja sivu näyttää sen osion otsikon alla ("Päivitetty 27.12. klo 8.05"). Avaimet: `lyhyesti`, `bulletiinit`, `tilannekuva`, `saa`, `lumi`, `kentalta`, `asemat`, `historia`, `paivittain`, `lumipeite`, `havainnot`, `webcamit`, `windy`. Päivitä aika **vain niille osioille, joiden data oikeasti haettiin tai päivitettiin tässä päivityksessä**. Jos osiota ei päivitetty, jätä sen vanha aika ennalleen, älä siirrä sitä eteenpäin. Aika on Chamonix'n aikaa muodossa `2026-12-27T08:05`; pelkkä päivämäärä `2026-12-26` käy, kun kellonaikaa ei tiedetä. Jos aikaa ei tiedetä lainkaan, arvo on `null` ja sivulla lukee "Päivitysaikaa ei tiedossa". Älä keksi tarkkaa aikaa: käytä lähteen omaa aikaa (esimerkiksi bulletiinin `laadittu`, `asemat_paivitetty`, `lumipeite.paivitetty`, `havainnot.paivitetty`) tai hetkeä, jolloin osion data haettiin.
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
- **`bulletiinit`** sisältää järjestyksessä Ranskan, Italian ja Sveitsin. Päivitä jokaisen `laadittu`, `koskee` ja voimassaolo erikseen (ks. kohta Voimassaolo). Italian `raja_m` on `null`, kun bulletiini rajaa riskin metsänrajaan. Jos raja on metreinä, kirjoita se molempiin: `"raja": "2300 m"`, `"raja_m": 2300`.
- **`tyyppi`** (ongelmassa) valitsee EAWS:n vakiokuvakkeen: `new_snow`, `wind_slab`, `persistent_weak_layers`, `wet_snow` tai `gliding_snow`. Kuvake ladataan osoitteesta avalanches.org. **`korkeus`** piirtää vuorikuvakkeen: `ala` ja `yla` metreinä (tai `"metsänraja"`) ja `teksti` kuvan alle.
- **`ilmansuunnat`** piirtää ruusukkeen. Jätä kohta pois, jos bulletiini ei anna ilmansuuntia.
- **AINEVAn sivu näyttää julkaisuajan selaimesi aikavyöhykkeessä.** Muunna se Chamonix'n ajaksi.
- **`historia`** on kunkin bulletiinin kolme edellistä päivää. Kun vaihdat päivän, siirrä eilinen `historia`-listan loppuun ja poista vanhin.
- **`seuraava_paiva`:** jos ennusteen luku tai raja puuttuu, kirjoita `null`. Sivulla lukee silloin (puuttuu). Kun uusi bulletiini tulee, täytä `ylla`, `alla` ja `raja`.
- **`riskin_kehitys`** ja **`yhteista`** ovat omia tiivistelmiäsi. Päivitä ne aina, kun riski muuttuu.
- **`tarkeaa_tanaan`** on suluille ja varoituksille. Tyhjä lista on `[]`. Anna jokaiselle `alku`, `loppu` (tai `null`, jos päättymisaikaa ei tiedetä), `vahvistettu` (milloin tieto on viimeksi tarkistettu lähteestä) ja `lahde_tyyppi` (`viranomainen` tai `uutinen`). Ajat ovat muotoa `2026-12-23T08:15:00+01:00`.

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
- Tason voi valita osoitteessa: `?taso=tuuli` (riski, tuuli, lampo, lumi, havainnot, webcam, leikkaus).
- **Havainnot-taso** näyttää kohdan `havainnot` lumiprofiilit (ympyrä, väri vakausluokan mukaan) ja ilmoitetut lumivyöryt (kolmio). Aikajanalla valittuna päivänä näkyvät vain sen päivän havainnot.
- Jos 3D ei aukea, sivu näyttää leikkauskuvan.
- Italian metsänraja on arvioitu välille 1900–2200 m (`METSA` tiedostossa `kartta3d.js`).

## Lumipeite, havainnot ja päivä päivältä

Nämä kolme osiota lisättiin 23.12.2026. Kaikki luvut luetaan lähteistä käsin, kuten muukin data.

### Lumipeitteen lämpötila (`lumipeite` tiedostossa `olosuhteet.json`)

- Asemat: L'Ecreuleuse (FNH2) ja Pointe de Toules (BOV2). Glacier de l'Evolella (FOU2) ei ole lumen sisäisiä antureita.
- Lähde: `https://measurement-api.slf.ch/public/api/imis/station/FNH2/measurements?period_in_days=7`. Kentät: `TS0_30MIN_MEAN`, `TS25_30MIN_MEAN`, `TS50_30MIN_MEAN`, `TS100_30MIN_MEAN` (anturit 0, 25, 50 ja 100 cm maasta), `TSS_30MIN_MEAN` (lumen pinta), `TA_30MIN_MEAN` (ilma) ja `HS` (lumensyvyys).
- **`anturit`**: `cm`, `t` ja `lumessa`. Merkitse `lumessa: false`, jos anturin lukema on vaihdellut viikossa yli 1,5 astetta. Silloin se on ilmassa.
- **`pinta`** ja **`ilma`**: `t` on viimeisin lukema, `min24` ja `max24` viimeisen 24 tunnin alin ja ylin.
- **`kerrokset`**: `g` on lämpötilaero jaettuna kerroksen paksuudella metreinä (°C/m). Ylimmälle kerrokselle `g_yo` on sama laskettuna pinnan yön alimmalla lukemalla.
- **`hs_luotettava`**: `false`, jos jokin anturi on lumen sisällä, vaikka se on mitatun lumensyvyyden yläpuolella. Näin on Pointe de Toulesilla: lunta on anturien kohdalla enemmän kuin syvyysmittarin alla. Silloin ylintä kerrosta ei lasketa.
- **`raja`** on nyrkkisääntö 10 °C/m, jonka yläpuolella särmikkäät kiteet kasvavat nopeasti.
- 14 päivän sarjat ovat tiedostossa `historia.json` aseman kohdassa `d`: `l0`, `l25`, `l50` ja `l100` (päivän keskiarvot). Vanhemmat päivät saa arkistosta `https://measurement-data.slf.ch/imis/data/by_station/FNH2.csv`.

### Havainnot (`havainnot` tiedostossa `olosuhteet.json`)

- **Lumiprofiilit:** `https://snow-maps-sds.slf.ch/public/sds/map/SDS7D/v2/current/geojson` (koko Sveitsi, 7 päivää). Poimi kartan alueen profiilit (leveys 45,6–46,2, pituus 6,45–7,45). `vakaus` on `STRONG`, `MEDIUM`, `WEAK` tai `null`, ja `testi` on `RB`, `ECT`, `NOSTABTEST` tai `FLAT`. Yksittäiseen profiiliin ei ole suoraa linkkiä, joten linkki vie White Riskin profiilikartalle.
- **Lumivyöryt:** Data-Avalanchen julkinen syöte `https://www.data-avalanche.org/feed` (20 uusinta ilmoitusta koko Ranskasta ja lähialueilta). Kentät: `geo:lat`, `geo:long`, `avalanche:date_event` (UTC, muunna Chamonix'n ajaksi), `avalanche:orientation`, `avalanche:altitude_start` ja `avalanche:altitude_stop`. Kirjoita kuvaus omin sanoin, älä kopioi ilmoittajan tekstiä tai kuvia. `lahialue` on alle 50 km:n päässä Chamonix'sta olevat ilmoitukset kartan ulkopuolelta.
- Data-Avalanche ei kerro sivuillaan käyttöehtoja. Usein kysytyissä kysymyksissä yhdistys sanoo, ettei varsinaista rajapintaa ole, ja pyytää ottamaan yhteyttä (data.avalanche.org@gmail.com), jos haluaa käyttää tietokantaa laajemmin. Sivu käyttää vain julkista syötettä ja linkittää jokaisen ilmoituksen alkuperäiseen.
- **`missa`** on lähin asema tai kylä ja suunta siitä. Se lasketaan koordinaateista.

### Päivä päivältä (`paivittain` tiedostossa `historia.json`)

Viisitoista arvoa: 14 päivää ja tämä päivä. Ensimmäinen päivä on `alku`.

- **`lumi`**: uusi lumi asemittain, cm vuorokaudessa kunkin päivän aamuun mennessä. Sveitsi: `https://measurement-api.slf.ch/public/api/imis/daily-snow?period_in_days=7` (kenttä `HN_1D`; asemat FOU2, BOV2, FNH2) ja käsin mitatut lumikentät `https://measurement-api.slf.ch/public/api/study-plot/station/4CR0/measurements?period_in_days=7` (4CR0 La Creusaz, 4BP0 Bourg-St-Pierre). Ranska: Lognan ja La Flégère Météo-Francen tuntidatasta. Sveitsistä saa vain 7 päivää, joten vanhemmat päivät ovat `null`.
- **`yo`**: lumen pinnan ja ilman lämpötilaero (`TSS` − `TA`) keskiarvona klo 18–7 päivää edeltävänä yönä, kolmen aseman keskiarvo (FOU2, BOV2, FNH2). Mitä suurempi negatiivinen luku, sitä selkeämpi yö.
- **`pilvet`**: Ranskan havaitsijoiden aamupilvisyys kahdeksasosina (Météo-Francen tuntidatan sarake `N`, asemat 74056416 Lognan, 74056417 La Flégère, 74056418 Le Tour Balme ja 74056400 Chamonix-OBS). Mukaan otetaan vain aamun havainto (06 UTC eli klo 7). Keskiarvo pyöristettynä, ja 9 (taivas ei näy) lasketaan kahdeksaksi.
- **`aurinko`**: auringonpaiste prosentteina mahdollisesta (MeteoSwiss, päivätiedoston sarake `sremaxdv`): `https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/att/ogd-smn_att_d_recent.csv` (Les Attelas) ja sama osoite tunnuksella `gsb` (Col du Grand St-Bernard). Tämän päivän arvo on `null`, koska päivä on kesken.
- Chamonix'n asemilla ei ole auringonpaisteen tai säteilyn mittausta avoimessa datassa.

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

- **`tulkinnat`** sisältää AI-tulkinnat: `yhteenveto`, `lumivyoryt` ja `saa` ovat kappalelistoja, ja `laadittu` on kirjoitushetki. Jos vain yhden osan tekstiä on muutettu myöhemmin, kirjoita sen aika kohtaan `laadittu_osat`, esimerkiksi `{"lumivyoryt": "2026-12-23T12:15"}`. Päivitä ne aina, kun data muuttuu. Jos jokin lista puuttuu, sen osan AI-tulkintaa ei näytetä.
- **`tulkinnat.etusivu`** on etusivun "Tänään lyhyesti, tulkinta" heti lumivyöryvaaran jälkeen. Se on lista kohtia `{"otsikko": {"fi": ..., "en": ...}, "teksti": {"fi": ..., "en": ...}}`. Kirjoita se joka päivityksessä selkokielisesti myös ei-asiantuntijalle, päätöksenteon tueksi, tässä järjestyksessä: riski (ja mitä luku ei tarkoita), missä varoa, lumi, sää ja tuuli, käytännön merkitys. Perusta teksti mitattuihin asemiin verrattuna bulletiiniin: tuulen kuormitussuunnat ja niiden vaihtelut, lämpötilakehitys, erota mittaus ja ennuste, älä keksi tietoja äläkä anna väärää varmuutta tai arvioi yksittäisen rinteen turvallisuutta. Lisää jokaiseen neljään ensimmäiseen kohtaan myös `"lyhyt": {"fi": ..., "en": ...}`: yksi tai kaksi lyhyttä virkettä, jotka näkyvät etusivulla (koko teksti on "Lue lisää" -kohdassa). Jos `etusivu` puuttuu, sivu näyttää varalla `yhteenveto`-kappaleet, mutta se ei korvaa etusivu-listaa.
- **`saa.maat`** on sääkortti maittain: `teksti`, `arvot` (neljä kohtaa aina samassa järjestyksessä: tuuli ylhäällä, nollaraja, lämpötila ylhäällä, uusi lumi; kussakin `arvo` ja tarkenne `lisa`, puuttuva on `null`), `huomenna`, `lahde`, `linkki` ja `laadittu`. Lähteet: Ranska Météo-Francen bulletiini, Italia [Centro Funzionalen sääbulletiini](https://cf.regione.vda.it/it/bollettino-meteo), Sveitsi SLF:n bulletiinin kohdat `weatherForecast` ja `weatherReview` (koneluettava tiedosto alla).

## Ennen kuin muutat `index.html`-tiedostoa

Hae ensin uusin versio (`git pull`) ja muokkaa sitä. Vanhemman kopion päälle tallentaminen poistaa muiden tekemät muutokset. Päivittäinen päivitys muuttaa vain datatiedostoja.

## Hissit ja Meteoblue

Sää-osassa on hissien tila ja Meteoblue-pistelinkit. Data on tiedostossa `olosuhteet.json` kohdissa `hissit` ja `meteoblue`, ja osioiden päivitysajat kohdissa `paivitysajat.hissit` ja `paivitysajat.meteoblue`.

- `hissit.alueet`: Chamonix ja Courmayeur erikseen. Jokaisella alueella on `nimi` (fi/en), `tila`, `auki`/`yhteensa`, `lahde`, `linkki`, `vahvistettu` (milloin tila tarkistettiin lähteestä) ja tarvittaessa `huomio` sekä `kohteet` (sektorit tai yksittäiset hissit samoilla kentillä).
- `tila` on `auki`, `kiinni`, `viive` (viive tai tilapäinen pysähdys), `osittain` (osittain auki) tai `ei_vahvistettu`.
- Lähteet: Chamonix Lumiplan (https://bulletinv3.lumiplan.pro/bulletin.php?station=chamonix&lang=en) ja Courmayeurin virallinen live-sivu (https://www.courmayeur-montblanc.com/en/slopes-lifts/live-situation/). Jos hissikohtaista tilaa ei vahvistu virallisesta lähteestä, merkitse tilaksi `ei_vahvistettu` ja `auki`/`yhteensa` arvoksi `null`. Älä käytä ristiriitaisia kolmannen osapuolen lukuja.
- `meteoblue.kohteet`: piste-ennustelinkit kohteisiin Chamonix, Aiguilles Rouges, Aiguille du Midi, Courmayeur–Dolonne, Mont de la Saxe ja Punta Helbronner (`nimi` fi/en, `korkeus_m`, `lat`, `lon`, `linkki`). Tarkista linkkien toimivuus, kun niitä muutat.
- Meteoblue on **malliennuste, ei mittaus**. Se ei korvaa asemien havaintoja eikä olosuhteiden tarkistusta paikan päällä; huomautus näkyy sivulla molemmilla kielillä kohdasta `meteoblue.huomio`.
- Päivitä `paivitysajat.hissit` vain, kun hissitilat on haettu lähteistä, ja `paivitysajat.meteoblue` vain, kun linkit on tarkistettu.

## Windyn ennustekartta

Sää-osassa on Windyn oma upotus (`embed.windy.com`). Se ladataan vasta, kun lukija avaa sen. Paikka, zoomaus ja tasot ovat `index.html`-tiedoston funktiossa `windy`.

## Tiivistelmä sivun alussa

Osio "Lyhyesti" lasketaan samasta datasta kuin muu sivu, joten sitä ei päivitetä erikseen. Tuulikortti näyttää kolme tuulisinta asemaa yli 2400 metrissä, ja lumikortti asemat Couvercle, Mont de la Saxe ja Glacier de l'Evole. Kentät `yhteista`, `riskin_kehitys` ja `tulkinta` ovat tiedostossa, mutta sivu ei tällä hetkellä näytä niitä.

Lumikortissa on kolme erillistä tietoa: viimeisin lumensyvyys (`lumi.nyt`), muutos vuorokautta aiempaan (`lumi.ennen`) ja päiväarvojen erotus päivämäärillä, esimerkiksi "19.–22.12. +27 cm". Erotus lasketaan tiedoston `historia.json` sarjasta `d.hs`: sarjan viimeinen päivä ja kolme kalenteripäivää aiempi. Päivät haetaan päivämäärän mukaan (`paivat.alku`), ei taulukon lopusta. Jos jompikumpi arvo puuttuu, sivu näyttää "ei vertailuarvoa". Mikään näistä ei ole uuden lumen määrä.

## Voimassaolo

Sivu päättelee tiedotteen tilan lähteen omasta voimassaoloajasta, ei kalenteripäivästä. Kirjoita jokaiselle tiedotteelle:

- **`julkaistu`**: lähteen julkaisuhetki.
- **`voimassa`**: `alku` ja `loppu`. Koneluettavassa tiedotteessa ne ovat kohdassa `validTime` (`startTime`, `endTime`).
- **`seuraava_julkaisu`**: lähteen ilmoittama seuraava päivitys (`nextUpdate`) tai `null`.
- **`uusi_yleensa_klo`** on vain arvio seuraavasta julkaisusta. Se ei vaikuta tilaan.
- **`puuttuu`**: `true`, jos tiedotetta ei saatu. Sivu näyttää silloin "tiedotetta ei saatu" ja linkin lähteeseen.

Ajat kirjoitetaan aikavyöhykkeen kanssa, esimerkiksi `2026-12-23T18:00:00+01:00`. Lähteen ajat ovat UTC-aikaa, joten lisää talvella tunti ja kesällä kaksi ja kirjoita vastaava loppuosa (`+01:00` tai `+02:00`). Sivu näyttää ajat aina Chamonix'n aikana lukijan omasta aikavyöhykkeestä riippumatta.

Tilat ovat **tulee voimaan**, **voimassa**, **päättynyt**, **tiedotetta ei saatu** ja **voimassaoloa ei ole vahvistettu**. Viimeinen tulee, jos `voimassa` puuttuu: sivu ei arvaa voimassaoloa. Sama tila ohjaa tiivistelmää, tiedotekorttia, kehitystaulukkoa, riskikarttaa, leikkauskuvaa, yläreunan varoitusta ja AI-tulkintaa:

- Päättynyttä tiedotetta ei näytetä nykyhetken lukuna. Tiivistelmässä lukee "päättynyt klo 17" ja linkki uusimpaan, kortissa luvut ovat harmaat ja kartalla alue on väritön.
- Tila päivittyy itsestään voimassaolon rajalla, vaikka sivu olisi auki eikä verkkoyhteyttä olisi.
- Sivu hakee aineiston uudelleen kymmenen minuutin välein ja aina, kun lukija palaa välilehdelle. Jos haku epäonnistuu, vanha aineisto jää näkyviin ja yläreunassa kerrotaan viimeisin onnistunut haku.

**Ilmoitukset (`tarkeaa_tanaan`):** tuleva ilmoitus näkyy merkinnällä "Tulossa", päättynyt ei näy lainkaan. Jos `loppu` on `null`, ilmoitus näkyy voimassa olevana vain sen päivän, jona se on viimeksi vahvistettu (`vahvistettu`). Sen jälkeen sivu kertoo, ettei nykytilaa ole vahvistettu, eikä väitä tietä avatuksi tai suljetuksi.

**AI-tulkinta:** `tulkinnat.perustuu` kertoo, minkä tiedotteiden pohjalta tulkinta on kirjoitettu (maan tunnus ja tiedotteen `laadittu`). Kun tiedote vaihtuu tai kaikki tiedotteet ovat päättyneet, tulkinta siirtyy avattavaksi otsikolla "Aiempi tulkinta". Päivitä `perustuu` aina, kun kirjoitat tulkinnan uudelleen.

Sivu varoittaa lisäksi, kun asematiedot ovat vähintään 12 tuntia vanhoja.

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
- Lumiprofiilit: [SLF, White Risk](https://whiterisk.ch/en/conditions/snow-profiles)
- Havaitut lumivyöryt: [Data-Avalanche](https://www.data-avalanche.org/now), yhdistyksen julkinen syöte
- Auringonpaiste: [MeteoSwiss, avoin data](https://www.meteoswiss.admin.ch/services-and-publications/service/open-data.html)
- Riskihistoria ja aluerajat: [avalanche.report](https://avalanche.report/), tiedostot kohdassa Koneluettavat bulletiinit
- 3D-kartta: [MapLibre GL JS](https://maplibre.org), korkeusmalli [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), pohjakartta © OpenTopoMap (CC-BY-SA), © OpenStreetMap contributors
