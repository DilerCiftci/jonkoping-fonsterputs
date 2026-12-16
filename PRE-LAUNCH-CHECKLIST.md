# Pre-launch checklist

- Lägg in webbhotellets webb-DNS för rot och `www` i Cloudflare, aktivera HTTPS och verifiera domänen. Behåll Email Routings MX/TXT-poster.
- Kontrollera i EmailJS-dashboarden att tjänsten (`service_xhnyqyp`) är ansluten till rätt e-postkonto och att mallen (`template_1edsul3`) har rätt mottagare, `{{reply_to}}` som Reply-To och `{{subject}}` som ämne.
- Begränsa tillåtna domäner för EmailJS till `jonkopingfonsterputs.se` under Account → Security.
- Skicka riktiga testförfrågningar från den publicerade webbplatsen. Bekräfta mejlleverans i inkorgen/skräpposten och att alla fält är ifyllda. Bilder skickas inte med formuläret; kontrollera att instruktionen om att mejla bilden separat visas när en bild valts.
- Kontrollera EmailJS månadsgräns för antal mejl på din plan.
- Kontrollera att priser, företagspris och publicerade öppettider stämmer med verksamhetens aktuella upplägg.