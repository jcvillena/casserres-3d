# Casserres en 3D

Visor 3D navegable del poble de Casserres (Berguedà). És una web estàtica: `index.html`, cinc scripts i les dades.

## Fonts de dades

- Edificis, carrers, boscos i noms: [Overture Maps](https://overturemaps.org), versió 2026-12-16. Inclou dades de l'Instituto Geográfico Nacional, © els col·laboradors d'[OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL) i Microsoft.
- Relleu: Model digital del terreny de l'[Instituto Geográfico Nacional](https://www.scne.es/) (CC BY 4.0 scne.es) fins a 9 km i [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) a AWS per al fons.
- Alzina dels Colls: mides de [Plantipodes](https://plantipodes-am.cat/especies/alzines-records.pdf); silueta, camí i camp segons una foto (`alzina.js`).
- Carrer Major (`carrer.js`): façanes a partir de tres fotos fetes el 25 de maig de 2024; la pedra, les lloses i les banderes són dibuixades. Les cases que no hi surten són inventades.
- Parc dels Avets (`parc.js`): límits d'OpenStreetMap; arbres, tanca i mur segons una foto, amb mides aproximades.
- Plaça de Santa Maria, plaça de l'Ajuntament i plaça de la Creu (`carrer.js`): geometria pròpia amb mides aproximades, feta mirant una foto pròpia i les de Wikimedia Commons ([Santa Maria](https://commons.wikimedia.org/wiki/Category:Pla%C3%A7a_de_Santa_Maria_(Casserres)), [Ajuntament](https://commons.wikimedia.org/wiki/Category:Pla%C3%A7a_de_l%271_d%27Octubre_(Casserres)), [Creu](https://commons.wikimedia.org/wiki/Category:Pla%C3%A7a_de_la_Creu_(Casserres)), CC BY-SA). No s'hi copia cap imatge de Commons. Els costats que no surten a les fotos són inventats i els esglaons no hi són.
- Color del terreny: conté dades modificades de Copernicus Sentinel (2026).

Tret del que surt a les fotos, les façanes, els colors, les teulades, els arbres i els fanals són una recreació.

Joc «Encantats» (carpeta `encantats/`): personatges de les llegendes i de les festes amagats pels carrers, pensat per a nens amb un adult. S'hi entra des del botó del visor.
