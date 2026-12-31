# Kocia Akademia ✨ (PWA 0.8.5 — edukacyjna przygoda i studio księżniczki-kotki)

Kompletna aplikacja edukacyjno-kreatywna PWA dla 6-latki (`PL` / `EN` / `NL`) z trybem PC, klawiaturą fizyczną i pracą offline.

## Update 0.8.4 — Studio księżniczki-kotki
- Nowa, autorska postać SVG z wymiennymi strojami, dodatkami i scenami, bez zależności od zewnętrznych usług.
- Wektorowe miniatury ubrań zamiast emoji w garderobie.
- Przebieranka została zaprojektowana jako kreatywna nagroda wokół edukacyjnych zadań.
- Naprawione przypisanie rekwizytów do garderoby: część przedmiotów była zapisana pod nieobsługiwanym slotem i nie trafiała do właściwej kategorii.

## Update 0.8.5 — Galeria kolorowanek
- Galeria 74 kolorowanek SVG z wyszukiwaniem, kategoriami i oznaczeniem trudności.
- Wypełnianie zamkniętych obszarów, paleta z własnym kolorem, cofanie/powtarzanie, automatyczny zapis lokalny, eksport PNG i druk.
- Rysunki pochodzą z [pavelkukov/coloring-pages](https://github.com/pavelkukov/coloring-pages), na licencji CC BY-SA 4.0; wykaz źródeł i autorów jest w `public/coloring-pages/CREDITS.md`.
- Algorytm wypełniania pochodzi z [codingdudecom/fabricjs-floodfill](https://github.com/codingdudecom/fabricjs-floodfill) (MIT); zachowano jego informację licencyjną w `public/coloring-pages/FLOOD-FILL-MIT.txt`.

## Co nowego w Update 0.7
- **216 krótkich, dobranych słów w 12 kategoriach (`PL` / `EN` / `NL`)** + **ikony Microsoft Fluent Emoji 3D** z automatycznym cache PWA i wbudowanym zapasem offline.
- **3 odblokowywane poziomy trudności** osobno dla każdego języka + **inteligentne powtórki** (każda 5-słowowa runda miesza 3–4 nowe słowa z 1–2 już znanymi bez zwiększania limitu do zaliczenia poziomu).
- **Słownik obrazkowy (Tryb nauki):** wszedł w miejsce usuniętych Rebusów — prosta lista `ikona + słowo` w aktualnym języku z filtrami 12 kategorii i odsłuchem po kliknięciu.
- **Animowana Tęcza XP (`RainbowXpBar`):** rysuje się od lewej do prawej w górnym pasku i Profilu Dziecka.
- **Wszystkie 4 moduły kreatywne odblokowane:**
  - **Kolorowanki SVG** (6 obrazków, 12 kolorów, gumka, druk A4, nagroda za ukończenie).
  - **Ubieranka Kotka** (futerko, głowa, strój, dodatki, tło — podstawowe gratis + premium za Gwiazdki ⭐).
  - **Koci Domek** (4 interaktywne pokoje: *Salon*, *Sypialnia*, *Kuchnia*, *Ogród*, klikalne lampy i meble).
  - **Kotek Tamagotchi** (*Mruczka* — karmienie, mycie, zabawa, głaskanie i bonus szczęśliwego kotka).
- **Kotek Mistrz** zastąpił odznakę rebusową (skaluje się za poziomy XP: `2 → 5 → 10 → 20`).
