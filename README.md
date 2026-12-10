# Hotel Service Manager

Jednoduchá demonstrační webová aplikace pro elektronické zadávání a vyřizování požadavků hotelových hostů. Projekt vychází z TO-BE hotelového procesu a automaticky přiřazuje požadavky odpovědným oddělením.

## Technologie

- HTML
- CSS
- Čistý JavaScript
- localStorage a sessionStorage

Nepoužívá žádné externí knihovny ani další instalaci. Přihlašování a oprávnění jsou pouze simulované. Data jsou uložená pouze v jednom prohlížeči a aplikace neobsahuje skutečný backend, databázový server ani REST API.

## Spuštění

1. Otevřete soubor `index.html` přímo v webovém prohlížeči.
2. Případně soubor nahrávejte na GitHub Pages jako statický projekt.
3. Použijte níže uvedené fiktivní demonstrační účty.

Relativní odkazy na `style.css` a `script.js` umožňují provoz na GitHub Pages.

## Demonstrační přihlašovací údaje

| Role | Uživatelské jméno | Heslo | Rozsah |
|---|---|---|---|
| Host | `host204` | `hotel204` | Pokoj 204 |
| Druhý host | `host305` | `hotel305` | Pokoj 305 |
| Pokojská | `pokojova` | `uklid123` | Oddělení Úklid |
| Pracovník wellness | `wellness` | `wellness123` | Oddělení Wellness |
| Pracovník údržby | `udrzba` | `udrzba123` | Oddělení Údržba |

## Funkcionality

- Simulované přihlášení hosta i zaměstnance.
- Host může vytvářet požadavky, zvolit typ a podtyp služby, napsat popis a označit naléhavost.
- Host vidí pouze vlastní požadavky a jejich aktuální stav.
- Po vytvoření se požadavek automaticky přiřadí podle typu služby:
  - Úklid → Úklid.
  - Wellness → Wellness.
  - Technická závada → Údržba.
- Naléhavé požadavky mají vysokou prioritu, ostatní běžnou.
- Zaměstnanec vidí požadavky pouze svého oddělení.
- Zaměstnanec může převzít nový požadavek a následně ho označit jako vyřízený.
- Wellness může zaznamenat dostupnost a vyřídit požadavek, nebo zaznamenat nedostupnost s povinným důvodem.
- Stav a výsledek se po obnovení aplikace načtou z localStorage.

## Testovací scénáře

### 1. Úklid: vytvoření a vyřízení

1. Přihlaste se jako `host204`.
2. Zvolte „Nový požadavek“, typ `Úklid` a podtyp `Požadavek na úklid pokoje`.
3. Zadejte popis, například „Prosím o úklid pokoje“.
4. Odeslete požadavek.
5. Odhlaste se a přihlaste jako `pokojova`.
6. Převzěte požadavek a poté ho označte jako vyřízený.
7. Přihlaste se zpět jako `host204` a ověřte stav `Vyřízený` a výsledek.

### 2. Nedostupnost wellness

1. Přihlaste se jako host.
2. Vytvořte požadavek typu `Wellness`, například podtyp `Masáž`.
3. Přihlaste se jako `wellness`.
4. Převzěte požadavek.
5. Nevyplněný důvod nedostupnosti nesmí být uložen.
6. Zadejte důvod a požadavek označte jako `Nedostupný`.
7. Ověřte jeho výsledek po přihlášení hosta.

### 3. Neúplný formulář

1. Přihlaste se jako host.
2. Otevřete formulář nového požadavku.
3. Odešlete formulář bez typu nebo popisu.
4. Ověřte, že se zobrazí validační hlášení a nový požadavek se nevytvoří.

### 4. Automatické přiřazení oddělení a priority

1. Vytvořte běžný požadavek typu `Úklid`, `Wellness` a `Technická závada`.
2. Ověřte oddělení `Úklid`, `Wellness` a `Údržba`.
3. U jednoho požadavku zaškrtněte naléhavost.
4. Ověřte, že má prioritu `Vysoká`; ostatní by měly mít `Běžná`.

### 5. Zobrazení podle role

1. Přihlaste se jako host pokoje 204 a ověřte, že vidí jen své požadavky.
2. Přihlaste se jako pokojská a ověřte, že vidí jen požadavky oddělení Úklid.
3. Stejným způsobem ověřte oddělení Wellness a Údržba.

### 6. Zachování dat po obnovení

1. Vytvořte nebo upravte požadavek.
2. Obnovte stránku v aktuálním prohlížeči.
3. Přihlaste se stejným účtem a ověřte zachování požadavků a stavů.

## Známá omezení prototypu

- Účty, hesla a oprávnění jsou pouze demonstrační.
- Data se ukládají do localStorage jednoho prohlížeče.
- Session přihlášení je uložena pouze v sessionStorage dané záložky.
- Nenahrazuje skutečné přihlášení, bezpečnostní ověřování ani backend.
- Systém neodesílá e-maily, SMS ani skutečné push notifikace.
