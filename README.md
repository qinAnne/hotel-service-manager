# Hotel Service Manager

Hotel Service Manager je jednoduchá demonstrační webová aplikace vytvořená v rámci semestrálního projektu.

Aplikace vychází z navrženého TO-BE modelu hotelového procesu a slouží k elektronickému zadávání a vyřizování požadavků hotelových hostů. Jejím cílem je zjednodušit komunikaci mezi hosty a zaměstnanci hotelu a omezit manuální předávání požadavků prostřednictvím recepce.

## Použité technologie

- HTML – struktura aplikace.
- CSS – vizuální zpracování.
- JavaScript – funkcionalita a rozhodovací logika.
- localStorage – ukládání požadavků.
- sessionStorage – uchování přihlášení uživatele.

Aplikace nevyžaduje instalaci externích knihoven ani dalších technologií.

## Hlavní funkcionality

- Simulované přihlášení hostů a zaměstnanců.
- Elektronické zadávání požadavků na úklid, wellness a technické opravy.
- Automatické přiřazování požadavků odpovědným oddělením.
- Automatické určování priority podle naléhavosti požadavku.
- Převzetí a vyřizování požadavků zaměstnanci.
- Aktualizace stavu požadavků a evidence výsledku jejich vyřízení.
- Zobrazení přehledu požadavků podle uživatelské role.

## Demonstrační přihlašovací údaje

| Role | Uživatelské jméno | Heslo |
|---|---|---|
| Host – pokoj 204 | `host204` | `hotel204` |
| Host – pokoj 305 | `host305` | `hotel305` |
| Pokojská | `pokojova` | `uklid123` |
| Pracovník wellness | `wellness` | `wellness123` |
| Pracovník údržby | `udrzba` | `udrzba123` |

Uvedené účty a přihlašovací údaje jsou fiktivní a slouží výhradně k demonstraci aplikace.

## Spuštění aplikace

1. Stáhněte projekt z GitHub repozitáře pomocí možnosti **Code → Download ZIP**.
2. Rozbalte staženou složku.
3. Otevřete soubor `index.html` ve webovém prohlížeči.
4. Přihlaste se pomocí jednoho z demonstračních účtů.

Aplikaci lze také spustit online prostřednictvím GitHub Pages, pokud je tato možnost aktivována.

## Omezení prototypu

Aplikace představuje demonstrační prototyp, nikoliv plnohodnotný hotelový informační systém.

- Přihlašování a uživatelská oprávnění jsou pouze simulované.
- Data jsou ukládána lokálně v prohlížeči a nejsou sdílena mezi různými zařízeními.
- Aplikace neobsahuje skutečný backend, databázový server ani REST API.
- Požadavky jsou přiřazovány jednotlivým oddělením, nikoliv automaticky konkrétním zaměstnancům.
- Informování hosta probíhá prostřednictvím přehledu požadavků, nikoliv e-mailem nebo SMS.
