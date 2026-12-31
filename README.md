# Kocia Akademia ✨ (PWA Update 0.4)

Modularna aplikacja edukacyjna PWA dla 6-latki (`PL` / `EN` / `NL`) w klimacie gry mobilnej.

## Co nowego w Update 0.4 (plus komplet poprawek 0.3)
- **Matematyka obrazkowa (`MathEngine`):**
  - Wybór trybu: **Dodawanie (`+`)**, **Odejmowanie (`−`)**, **Wszystko (Mix)** + architektura gotowa na `×` i `÷`.
  - Reprezentacja obrazkowa na ikonach Fluent Emoji (dodawanie jako 2 grupy, odejmowanie jako 1 grupa z przekreślonymi elementami).
  - **Interaktywne liczenie palcem:** stukanie w obrazki zapala na nich kolejno numerki `1, 2, 3...`.
  - Poziom 1 (do 10) i Poziom 2 (do 18) w Panelu Rodzica, lektor w 3 językach, animowane liczenie pod żarówką, statystyki wg działań.
- **Rebusy obrazkowe (`RebusEngine`):**
  - Dedykowane zestawy rebusów osobno dla `PL`, `EN` i `NL` (klocki: obrazek, sylaba, odjęcie litery, zamiana).
  - Mądra żarówka czyta najpierw składowe rebusu (*„kot… plus… ek”*), ucząc 6-latkę zasady czytania rebusów.
- **Wszystkie poprawki z audytu 0.3:**
  - Naprawiony błąd `title` w `GameButtonProps` (czysty build `tsc -b`).
  - Naprawiony reset krzyżówki co 5 sekund (stabilne referencje i brak regeneracji przy tykaniu zegara).
  - Naprawiony przycisk „Wyzeruj profil (testy)” w Panelu Rodzica.
  - Naprawione nakładanie się słów w tym samym kierunku w generatorze krzyżówek (np. `SER`/`SERCE`).
  - Dodane polskie znaki (`ĄĆĘŁŃÓŚŹŻ`) w pełnej klawiaturze krzyżówek przy wyłączonym ignorowaniu diakrytyków.
  - Czyszczenie timerów `setTimeout` przy wychodzeniu z gier + dedykowana ikonka spódnicy.
