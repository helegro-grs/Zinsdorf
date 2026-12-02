# Zinsdorf

Gamifiziertes Lernprojekt zur Zinsrechnung (Mathematik, Jahrgang 8).

Schülerinnen und Schüler lösen Kurztests zu den Kapiteln der Zinsrechnung, verdienen Münzen und bauen damit ihr Grundstück im gemeinsamen Klassendorf aus – vom Zelt über die Holzhütte bis zum Steinhaus. Zusätzlich gibt es Belohnungen (z. B. Hausaufgaben-Joker), die bei der Lehrkraft eingelöst werden.

## Seiten

| Seite | Für wen | Inhalt |
| --- | --- | --- |
| `index.html` | Schüler | Anmeldung mit Nickname und Code, Mein Grundstück, Kurztests (Kap. 1–9), Shop, Klassendorf |
| `lehrer.html` | Lehrkraft | Übersicht aller Münzen und Kapitel, Belohnungen abhaken, Schüler anlegen und Codes drucken, Klassenziel |

## Demo-Modus

Solange in `js/config.js` nichts eingetragen ist, läuft alles im **Demo-Modus**: Die Daten liegen nur im jeweiligen Browser. Anmelden z. B. mit Nickname `SparFuchs` und Code `DEMO`. Den Lehrkraft-Bereich kann man im Demo-Modus mit beliebigen Angaben öffnen.

## Echten Betrieb einrichten (Supabase)

1. Kostenloses Konto auf [supabase.com](https://supabase.com) anlegen, neues Projekt erstellen, Region **Frankfurt (eu-central-1)** wählen.
2. In `supabase/setup.sql` die eigene E-Mail-Adresse bei `DEINE-EMAIL@BEISPIEL.DE` eintragen.
3. Im Supabase-Dashboard → **SQL Editor** den gesamten Inhalt von `supabase/setup.sql` einfügen und ausführen.
4. **Authentication → Users → Add user**: Konto für die Lehrkraft mit derselben E-Mail-Adresse und einem Passwort anlegen.
5. **Authentication → Sign In / Providers**: „Allow new users to sign up“ **ausschalten**, damit sich niemand sonst registrieren kann.
6. **Project Settings → API**: „Project URL“ und den „anon public“-Schlüssel in `js/config.js` eintragen.
7. Im Lehrkraft-Bereich unter „Schüler & Codes“ die Nicknames anlegen und die Codes ausdrucken.

## Datenschutz

- Es werden **keine Klarnamen** gespeichert, nur Nicknames. Die Zuordnung Nickname ↔ Schüler bleibt bei der Lehrkraft.
- Zugangscodes werden nur verschlüsselt (bcrypt) gespeichert.
- Schüler sehen im Klassendorf nur Nicknames und Gebäude, keine Münzstände oder Testergebnisse anderer.
- Vor dem Einsatz mit Schulleitung bzw. Datenschutzbeauftragten abstimmen.

## Technik

Statische Seiten (GitHub Pages) + Supabase (PostgreSQL mit Row Level Security). Schüler greifen nur über geprüfte Datenbankfunktionen zu (`login`, `submit_result`, `buy`, `village`); Münzen werden auf dem Server berechnet (pro Kapitel zählt der Bestwert).
