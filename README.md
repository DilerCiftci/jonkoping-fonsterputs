# Jönköping Fönsterputs

Statisk webbplats för Jönköping Fönsterputs.

## Företagsuppgifter

- Företagsnamn: Jönköping Fönsterputs
- Juridiskt namn: Diler Ciftci
- Webbplats: https://jonkopingfonsterputs.se
- E-post: kontakt@jonkopingfonsterputs.se
- Telefon: +46 73 687 73 10
- Verksamhetsområde: Jönköping med omnejd
- Skattestatus: Godkänd för FA-skatt

## Google Företagsprofil

- Namn: Jönköping Fönsterputs
- Webbplats: https://jonkopingfonsterputs.se
- Telefon: +46 73 687 73 10
- E-post: kontakt@jonkopingfonsterputs.se
- Kategori: Fönsterputs

## Formulär och konfiguration

Kontaktuppgifterna, formulärets aktiveringsstatus och EmailJS-nycklarna (Service ID, Template ID och Public Key) finns i `config.js`. Offertformuläret skickar förfrågningar via EmailJS från webbläsaren med `emailjs.send()`. EmailJS Public Key är avsedd att ligga i frontend-kod; begränsa i stället tillåtna domäner under Account → Security i EmailJS-dashboarden.

Mallen i EmailJS använder följande variabler: `{{subject}}`, `{{message}}` (alla uppgifter radvis), `{{reply_to}}`, `{{customer_type}}`, `{{name}}`, `{{email}}`, `{{phone}}`, `{{address}}`, `{{property_type}}`, `{{standard_windows}}`, `{{sash_windows}}`, `{{outside_only}}`, `{{two_storey}}`, `{{recurring}}`, `{{date}}`, `{{time}}`, `{{comment}}`, `{{has_image}}` och `{{estimate}}`.

Bilder skickas inte med formuläret; användaren får i stället instruktion att mejla bilden separat. Nätverksfel och tidsgräns (20 sekunder) visas i formuläret utan att rensa ifyllda uppgifter. Vid felsökning: granska anropet till EmailJS under Network i webbläsarens utvecklarverktyg, samt Email History i EmailJS-dashboarden.

Formuläret samlar endast in de uppgifter som kunden själv fyller i. Det ska inte användas för känsliga personuppgifter. Läs igenom EmailJS aktuella integritetsvillkor och kontrollera leverantörernas behandling innan formuläret används för riktiga kunduppgifter.

## Publicering

- Publicera webbplatsen via HTTPS på https://jonkopingfonsterputs.se.
- Kontrollera offertformulär, mobilmeny, offertkalkylator och tackflöde efter publicering.
- Kontrollera kontaktlänkar, interna länkar, cookieinställningar och juridiska sidor.
- Webbplatsen publicerar ingen hemadress. Kontrollera verksamhetens aktuella informationskrav innan publicering.

## Projektfiler

- `index.html` – startsida, priser, kalkylator och offertformulär.
- `integritet.html` – integritetspolicy.
- `cookiepolicy.html` – cookies och lokal webbläsarlagring.
- `villkor.html` – villkor och köpvillkor.
- `offertvillkor.html` – offertflöde och avtalsbildning.
- `avbokningsvillkor.html` – avbokning och ångerrätt.
- `personuppgiftshantering.html` – hantering av rättighetsbegäranden.
- `personuppgiftspolicy.html` – sammanfattande personuppgiftspolicy.
- `gdpr.html` – GDPR-information och rättigheter.
- `config.js` – kontaktuppgifter, formuläraktivering och EmailJS-nycklar.
- `sitemap.xml`, `robots.txt`, `manifest.json` – sökindexering och webbplatsmetadata.