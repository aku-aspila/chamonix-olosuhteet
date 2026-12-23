# Chamonix'n olosuhteet

Suomenkielinen yhteenveto Chamonix'n ja Courmayeurin lumivyöryriskistä, säästä, tuulesta ja lumesta. Riski tulee kahdesta bulletiinista: Ranskan (Météo-France) ja Italian (Valle d'Aosta, AINEVA).

Sivu: https://aku-aspila.github.io/chamonix-olosuhteet/

**Tämä on projekti, ei virallinen bulletiini.** Tarkista aina alkuperäiset bulletiinit ja olosuhteet paikan päällä.

## Tiedostot

| Tiedosto | Sisältö |
|---|---|
| `olosuhteet.json` | Kaikki päivittyvät tiedot. Yleensä muutat vain tätä. |
| `index.html` | Sivun ulkoasu ja toiminta. |
| `asemakartta.jpg` | Asemat kartalla. |

## Päivitys

1. Avaa `olosuhteet.json` GitHubissa ja valitse kynä (Edit).
2. Päivitä arvot ja päivämäärät. Kellonajat ovat Chamonix'n aikaa muodossa `2026-12-23T08:00`.
3. Paina Commit changes. Sivu päivittyy yleensä muutamassa minuutissa.
4. Avaa sivu ja tarkista, ettei siinä ole punaista virheilmoitusta.

Muista nämä:

- **`asemat_paivitetty`** on mittausten kellonaika, ei tallennushetki.
- **Sääennusteessa on neljä arvoa:** yö, aamu, iltapäivä ja ilta. Kopioi ne bulletiinin taulukosta samassa järjestyksessä.
- **Tuulen suunta** on se, mistä tuulee (`NW` = luoteesta). Sivu kääntää nuolen itse. Tyynellä `suunta` on `null` ja `tuuli` on `0`.
- **Puuttuva mittaus:** merkitse `nyt` ja `vrk` arvoksi `null`. Älä jätä vanhaa lukua.
- **Kuvat:** päivitä `kuvat`-kohdan päivämäärä vain, kun vaihdat kuvan. Sivu piilottaa kuvan, jonka päivä ei täsmää muihin tietoihin.
- **`bulletiinit`** sisältää ensin Ranskan ja sitten Italian. Päivitä kummankin `laadittu` ja `koskee` erikseen. Italian `raja_m` on `null`, kun bulletiini rajaa riskin metsänrajaan. Jos raja on metreinä, kirjoita se molempiin: `"raja": "2300 m"`, `"raja_m": 2300`.
- **`ilmansuunnat`** piirtää ruusukkeen. Jätä kohta pois, jos bulletiini ei anna ilmansuuntia.
- **AINEVAn sivu näyttää julkaisuajan selaimesi aikavyöhykkeessä.** Muunna se Chamonix'n ajaksi.
- **`yhteista`** on oma tiivistelmäsi molemmista. Päivitä se aina, kun riski muuttuu.
- **`tarkeaa_tanaan`** on suluille ja varoituksille. Tyhjä lista on `[]`.

## Vanhentuneet tiedot

Sivu varoittaa lukijaa itse, kun

- asematiedot ovat vähintään 12 tuntia vanhoja
- uusi bulletiini on yleensä jo julkaistu (`uusi_yleensa_klo`: Ranska 16.30, Italia 17.30)
- bulletiinin päivä on ohi.

## Koneluettavat bulletiinit

Samat tiedot JSON-muodossa. Vaihda päivä osoitteeseen.

- Italia, alue `IT-23-AO-14` (Val Ferret): `https://static.avalanche.report/eaws_bulletins/2026-12-23/2026-12-23-IT-23.json`
- Ranska, alue `FR-03` (Mont-Blanc): `https://static.avalanche.report/eaws_bulletins/2026-12-23/2026-12-23-FR.json`

## Lähteet

- [Météo-Francen lumivyörybulletiini, Mont-Blanc](https://skitour.fr/neige/bera_03.pdf) (skitour.fr:n kopio)
- [Sama bulletiini Chamonix'n matkailutoimiston sivulla](https://www.chamonix.com/bulletin-avalanche)
- [La Chamoniarde, Fil info](https://www.chamoniarde.com/montagne/fil-info?activity=toutes&id=)
- [Valle d'Aostan lumivyörybulletiini, AINEVA](https://bollettini.aineva.it/bulletin/latest?region=IT-23-AO-14&lang=it): © Regione Autonoma Valle d'Aosta, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fi), suomennettu ja lyhennetty
- [Centro Funzionale, lumiasemat alue D](https://cf.regione.vda.it/allegati/bollettini/dettaglio/nivometri_Zona_D.pdf)
- Météo60:n asemat
- Kartta: © OpenTopoMap (CC-BY-SA), © OpenStreetMap contributors
