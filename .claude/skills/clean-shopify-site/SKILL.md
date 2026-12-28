---
name: clean-shopify-site
description: Clean, rustige Shopify-webshop ontwerpen of aanpassen in wit, beige en bruin. Gebruik bij elke pagina, sectie of thema-wijziging voor Soleine of een ander merk in deze stijl, bij het namaken van een sectie uit een screenshot of video, en bij een controle van snelheid, links of SEO van de winkel.
---

# Clean Shopify-site

Het voorbeeld van deze stijl is `soleine-theme/`. Begin daar: hergebruik de secties, kleuren en fonts voordat je iets nieuws maakt.

## Drie regels

1. **Eén boodschap per scherm.** Eén titel, hooguit twee zinnen, hooguit één knop.
2. **Eén scrollmoment per pagina.** Het laat zien wat het product doet, zoals de klok van 22:30 naar 07:00. Al het andere staat stil of schuift nauwelijks.
3. **Foto's dragen de pagina.** Groot, van rand tot rand, in ochtendlicht. Vlakken en lijnen blijven leeg.

## Stijl

- Wit is de basis en vult het grootste deel van elke pagina. Linnen is er voor één of twee rustige vlakken, klei alleen voor het avondmoment, espresso voor tekst en knoppen. De waarden staan in `config/settings_schema.json`.
- Tenor Sans voor titels, Instrument Sans voor de rest. Beide staan als bestand in `assets/`.
- Titels in gewone zinsletters en één kleur. Nummers alleen bij echte stappen.
- Teksten in het Nederlands, kort en concreet. Productnamen in het Engels.

## Werkwijze

1. **Referentie.** Vraag om een site of screenshot die de gebruiker mooi vindt, of gebruik de laatst gedeelde. Schrijf op wat je overneemt: indeling, ritme of beweging. Klaar als elk punt een techniek is; code, foto's, teksten en logo's van een ander merk maak je zelf opnieuw.
2. **Sectie.** Eén `.liquid`-bestand per sectie, met elke tekst, foto en link als instelling en een voorbeeldfoto via `snippets/foto.liquid`. Klaar als de gebruiker alles in de thema-editor kan wijzigen.
3. **Beweging.** Laat scroll één CSS-variabele van 0 naar 1 sturen (zie `avond-ochtend.liquid` en `startNacht` in `theme.js`). Fotolagen, `clip-path`, verschuiving en kleur volgen die variabele. Klaar als de sectie ook leesbaar is zonder JavaScript en met `prefers-reduced-motion`.
4. **Bekijken.** Render met `scripts/preview.mjs` en maak schermafbeeldingen op 360, 390, 720 en 1360 px breed, van elke pagina en van begin, midden en eind van het scrollmoment. Klik de route startpagina, product, maat, winkelmand door. Klaar bij nul scriptfouten, nul ontbrekende bestanden en nul zijwaartse scroll.
5. **Controleren.** Draai `@shopify/theme-check-node`. Klaar bij nul meldingen.

## Claims en foto's

- Een eigenschap komt pas live als een sample die heeft bewezen. Zet onbewezen eigenschappen in het eindbericht op een lijstje.
- AI-foto's zijn voorbeelden. Vervang ze vóór de verkoop door foto's van het echte product.
- Reviews, aantallen en kortingen zijn echt of ontbreken.
- Satijn van polyester heet satijn, nooit zijde.

## Een winkel die al draait

Loop deze vier punten langs, toon de gevonden problemen en wijzig pas na akkoord: kapotte links, laadsnelheid (afbeeldingen, lettertypen, apps), SEO (titels, beschrijvingen, alt-teksten, structured data) en zoekopdrachten zonder resultaat.

## Valkuilen

- Shopify zet elke sectie in een eigen `div`. `position: sticky` op de kop werkt daarom alleen op die omhullende `div`.
- Een formulier met een veld `name="id"` overschrijft `form.id`. Gebruik `form.matches('#…')`.
- Een GitHub-koppeling met Shopify verwacht het thema in de hoofdmap van een branch. Vanuit een submap gebruik je een zip.
