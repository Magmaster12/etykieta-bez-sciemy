/* =========================================================================
   ETYKIETA BEZ ŚCIEMY – Baza wiedzy naukowej i silnik aplikacji (app.js)
   Struktura pliku:
     1. Konfiguracja 4 warstw (z podpisami weryfikacji eksperckiej) i 6 produktów Rentgena
        (w tym: Słowniczek bez żargonu, Interakcje związków, Tańsze zamienniki i klikalne źródła)
     2. Baza danych Modułu 2: Skaner Leków (ChPL vs Suplement) i Certyfikatów (Rejestry)
     3. Baza 12 pytań Quizu „Sprawdź się!” (krótkie puenty naukowe w stylu Duolingo + źródła)
     4. Baza 3 pytań kontrolnych „Przed i Po” (Miernik SMART) oraz Kierunku rozwoju 2027
     5. Makiety opakowań SVG
     6. Zarządzanie stanem (localStorage) i nawigacja 4-krokowa
     7. Silniki widoków: Rentgen, Skaner, Quiz, Ściągawka PNG, Test Przed/Po i Etap 2027
     8. Inicjalizacja aplikacji (DOMContentLoaded)
   ========================================================================= */

'use strict';

/* =========================================================================
   1. KONFIGURACJA 4 WARSTW (Z PODPISAMI WERYFIKACJI EKSPERCKIEJ)
   ========================================================================= */
const LAYER_META = {
  chemia: {
    label: 'Chemia',
    icon: '🧪',
    verifiedBy: 'Zweryfikowano: Inga Werecka – nauki chemiczne',
    pinBg: 'bg-sky-600',
    pinBorder: 'border-sky-200',
    activeTab: 'bg-sky-600 text-white border-sky-600 shadow-sm',
    inactiveTab: 'bg-sky-50/70 text-sky-900 border-sky-200 hover:bg-sky-100',
    boxClass: 'bg-sky-50/50 border-sky-300',
    tagClass: 'bg-sky-100 text-sky-900'
  },
  prawo: {
    label: 'Prawo',
    icon: '⚖️',
    verifiedBy: 'Zweryfikowano: Jakub Sawicki i Jagoda Szemberska – nauki prawne',
    pinBg: 'bg-indigo-600',
    pinBorder: 'border-indigo-200',
    activeTab: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
    inactiveTab: 'bg-indigo-50/70 text-indigo-900 border-indigo-200 hover:bg-indigo-100',
    boxClass: 'bg-indigo-50/50 border-indigo-300',
    tagClass: 'bg-indigo-100 text-indigo-900'
  },
  jakosc: {
    label: 'Jakość',
    icon: '🏅',
    verifiedBy: 'Zweryfikowano: Maria Pilarczyk – zarządzanie i jakość',
    pinBg: 'bg-amber-500',
    pinBorder: 'border-amber-200',
    activeTab: 'bg-amber-500 text-white border-amber-500 shadow-sm',
    inactiveTab: 'bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100',
    boxClass: 'bg-amber-50/50 border-amber-300',
    tagClass: 'bg-amber-100 text-amber-900'
  },
  grafika: {
    label: 'Grafika',
    icon: '🎨',
    verifiedBy: 'Zweryfikowano: Karolina Peek – sztuki plastyczne',
    pinBg: 'bg-rose-600',
    pinBorder: 'border-rose-200',
    activeTab: 'bg-rose-600 text-white border-rose-600 shadow-sm',
    inactiveTab: 'bg-rose-50/70 text-rose-900 border-rose-200 hover:bg-rose-100',
    boxClass: 'bg-rose-50/50 border-rose-300',
    tagClass: 'bg-rose-100 text-rose-900'
  }
};

const CATEGORY_RULE_HINTS = {
  all: 'Wybierz przykład poniżej – każdy pokazuje inny mechanizm chemiczny, prawny i percepcyjny.',
  leki: '💊 Zasada: Lek (URPL/GIF) wymaga badań skuteczności i kontroli dawki przed wejściem na rynek.',
  suplementy: '🧴 Zasada: Suplement diety to prawnie żywność (GIS) – uzupełnia dietę, ale nie leczy chorób.',
  kosmetyki: '✨ Zasada: Lista INCI szereguje składniki malejąco (>1%), ale nie podaje ich dokładnych stężeń.',
  zywnosc: '🥗 Zasada: Porównuj cukry i energię na 100 g, a symbole E oceniaj po konkretnej cząsteczce.'
};

/* =========================================================================
   1B. BAZA 6 PRODUKTÓW W RENTGENIE ETYKIETY (z pełną chemią bez żargonu)
   ========================================================================= */
const PRODUCTS = [
  {
    id: 'magnelek-b6',
    mainCategory: 'leki',
    shortName: 'MagneLek B6',
    name: 'MagneLek B6 – Produkt leczniczy (OTC)',
    category: '💊 Lek (Produkt leczniczy OTC)',
    scientificPrinciple: 'Biodostępność zależy od formy chemicznej soli (organiczny mleczan vs tlenek), a status leku gwarantuje przebadaną dawkę jonów Mg²⁺.',
    verdict: 'kupuje',
    teaser: 'Porównujesz magnez w aptece. Na prostym pudełku widnieje napis „Produkt leczniczy”, numer pozwolenia URPL oraz konkretna dawka jonów Mg²⁺ z mleczanu magnezu i witaminy B6. Jak oceniasz rzetelność tej etykiety?',
    verdictHeadlineKupuje: 'Trafna ocena! To wzorcowo oznaczony produkt leczniczy o wysokiej biodostępności.',
    verdictHeadlineSciema: 'Warto przyjrzeć się bliżej – to lek OTC podlegający rygorystycznej kontroli farmaceutycznej.',
    verdictSummary: 'Status produktu leczniczego oznacza potwierdzoną badaniami dawkę i rozpuszczalność tabletki oraz stały nadzór GIF/URPL. Jednocześnie, jak każdy lek, wymaga przestrzegania dawkowania i przeciwwskazań z ulotki.',
    pros: [
      'Status produktu leczniczego (OTC) – gwarantowana zawartość substancji czynnej w każdej serii (standard GMP).',
      'Dobrze rozpuszczalna organiczna sól (magnezu mleczan dwuwodny) z jasno podaną masą samych jonów Mg²⁺ (48 mg).',
      'Dodatek pirydoksyny (witaminy B6) realnie wspierający transport jonów magnezu do komórek.'
    ],
    cons: [
      'Wymaga sprawdzenia przeciwwskazań (m.in. ciężka niewydolność nerek) i zachowania odstępu od niektórych antybiotyków.',
      'Dla pełnej dawki terapeutycznej wymaga przyjmowania kilku tabletek w dawkach podzielonych.'
    ],
    layers: {
      chemia: {
        x: 50, y: 54,
        title: 'Organiczna sól (mleczan) vs słabo przyswajalny tlenek magnezu',
        text: 'Magnezu mleczan dwuwodny to sól organiczna dobrze rozpuszczalna w wodzie, dzięki czemu uwalnia wolne jony Mg²⁺ znacznie skuteczniej niż tani nieorganiczny tlenek magnezu (wchłaniany zaledwie w ok. 4%). Etykieta uczciwie rozdziela masę całej soli (500 mg) od realnej dawki samych jonów magnezu (48 mg Mg²⁺).',
        sourceSummary: 'Przeglądy farmakologiczne potwierdzają, że organiczne sole magnezu (mleczan, cytrynian) osiągają istotnie wyższą biodostępność w jelicie cienkim niż nieorganiczny tlenek magnezu.',
        sourceLabel: 'Przegląd biodostępności soli magnezu (PubMed Central)',
        sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6683096/'
      },
      prawo: {
        x: 50, y: 80,
        title: 'Status Produktu Leczniczego i rejestracja w URPL',
        text: 'Zanim lek trafi na półkę, producent musi złożyć dokumentację badań jakościowych i klinicznych w Urzędzie Rejestracji Produktów Leczniczych (URPL). Każda seria może zostać skontrolowana i wstrzymana przez Główny Inspektorat Farmaceutyczny (GIF).',
        sourceSummary: 'Oficjalny rejestr rządowy pozwala po nazwie lub numerze pozwolenia pobrać ulotkę i Charakterystykę Produktu Leczniczego (ChPL) każdego dopuszczonego w Polsce leku.',
        sourceLabel: 'Rejestr Produktów Leczniczych (URPL / e-Zdrowie)',
        sourceUrl: 'https://rejestry.ezdrowie.gov.pl/rpl/search/public'
      },
      jakosc: {
        x: 74, y: 26,
        title: 'Rygor wytwarzania GMP i stabilność temperaturowa',
        text: 'Leki produkuje się w systemie GMP (Dobra Praktyka Wytwarzania), który bada nie tylko brak zanieczyszczeń, ale też czas rozpadu tabletki i stabilność substancji czynnej w deklarowanej temperaturze do 25°C aż do ostatniego dnia ważności.',
        sourceSummary: 'Nadzór GIF gwarantuje, że każda fabryka leków przechodzi regularne inspekcje laboratoryjne potwierdzające powtarzalność dawki w każdej tabletce.',
        sourceLabel: 'Główny Inspektorat Farmaceutyczny – Nadzór GMP',
        sourceUrl: 'https://www.gov.pl/web/gif'
      },
      grafika: {
        x: 28, y: 34,
        title: 'Hierarchia informacyjna podporządkowana bezpieczeństwu',
        text: 'Prawo farmaceutyczne narzuca czytelny zapis nazwy międzynarodowej substancji czynnej, dawki oraz postaci leku – bez krzykliwych obietnic reklamowych, gwiazdek i wymyślonych medali jakości.',
        sourceSummary: 'Ustawa Prawo farmaceutyczne zakazuje umieszczania na opakowaniu leku elementów o charakterze promocyjnym, które mogłyby wprowadzać pacjenta w błąd.',
        sourceLabel: 'Ustawa – Prawo farmaceutyczne (ISAP)',
        sourceUrl: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20011261381'
      }
    },
    glossary: [
      {
        term: 'Magnezu mleczan dwuwodny (48 mg Mg²⁺)',
        status: 'Potwierdzona wysoka przyswajalność',
        statusTone: 'emerald',
        plainMeaning: 'Organiczna sól kwasu mlekowego i magnezu połączona z dwiema cząsteczkami wody. Dobrze rozpuszcza się w przewodzie pokarmowym i dostarcza realnych jonów magnezu (w przeciwieństwie do słabo rozpuszczalnego tlenku magnezu w części suplementów).'
      },
      {
        term: 'Pirydoksyny chlorowodorek (Witamina B6 – 5 mg)',
        status: 'Potwierdzony kofaktor transportu',
        statusTone: 'sky',
        plainMeaning: 'Stabilna, rozpuszczalna w wodzie postać witaminy B6. W organizmie przekształca się w aktywny koenzym ułatwiający wnikanie jonów magnezu do wnętrza komórek.'
      },
      {
        term: 'Otoczka powlekająca (np. hypromeloza)',
        status: 'Bezpieczna substancja pomocnicza',
        statusTone: 'slate',
        plainMeaning: 'Obojętna farmakologicznie pochodna celulozy, która ułatwia połknięcie tabletki i chroni substancje czynne przed wilgocią z powietrza.'
      }
    ],
    interactions: {
      title: 'Witamina B6 + Jony magnezu (Mg²⁺) oraz pułapka z wapniem i antybiotykami',
      text: 'Aktywna forma witaminy B6 (fosforan pirydoksalu) tworzy z jonami magnezu kompleksy ułatwiające ich transport przez błony komórkowe – zwiększa wchłanianie jelitowe magnezu o ok. 20–40% i zmniejsza jego ucieczkę z moczem. Uwaga na interakcję odwrotną: popijanie magnezu mlekiem (dużo wapnia) lub łączenie go z antybiotykami z grupy tetracyklin/fluorochinolonów tworzy nierozpuszczalne związki i blokuje działanie leku (zachowaj 2–3 h odstępu).'
    },
    cheaperEquivalent: {
      title: 'Zasada leku generycznego – płacisz za cząsteczkę i jony, nie za reklamę TV',
      text: 'Każdy zarejestrowany lek OTC zawierający tę samą sól organiczną i dawkę (np. 48 mg jonów Mg²⁺ z mleczanu lub 100 mg z cytrynianu + 5 mg wit. B6) działa biologicznie identycznie niezależnie od marki (~14–18 zł zamiast ~30 zł za intensywnie reklamowany odpowiednik). Ta sama zasada dotyczy leków przeciwbólowych: czysty paracetamol 500 mg za 6 zł to dokładnie ten sam związek chemiczny co znana marka za 22 zł.'
    }
  },
  {
    id: 'krem-purebio',
    mainCategory: 'kosmetyki',
    shortName: 'Krem PureBio',
    name: 'Krem „PureBio – 100% Bez Chemii”',
    category: '✨ Kosmetyki',
    scientificPrinciple: 'Każdy składnik (także woda i aloes) jest związkiem chemicznym, a naturalne olejki eteryczne (np. Limonene) mogą silnie uczulać mimo etykiety „eko”.',
    verdict: 'sciema',
    teaser: 'Widzisz ten słoiczek w drogerii. Beżowo-zielone opakowanie, złota pieczątka „Eko Gwarancja” i wielki napis „100% Bez Chemii”. Na dole lista INCI z masłem shea oraz Limonene. Jak oceniasz rzetelność tych komunikatów?',
    verdictHeadlineSciema: 'Celna obserwacja! Sam krem nawilży skórę, ale hasła na froncie wprowadzają w błąd naukowy.',
    verdictHeadlineKupuje: 'Warto zajrzeć pod „zieloną” grafikę – hasło „100% bez chemii” przeczy podstawom nauki.',
    verdictSummary: 'Krem opiera się na poprawnym układzie wody i masła shea, jednak slogan „100% bez chemii” wykorzystuje chemofobię, złoty medal nie jest prawdziwym certyfikatem, a naturalne zapachy mogą podrażniać wrażliwą cerę.',
    pros: [
      'Zawiera skuteczny emolient okluzyjny (masło shea – Butyrospermum Parkii Butter) ograniczający utratę wody z naskórka.',
      'Zabezpieczony przed rozwojem bakterii i pleśni przebadanym konserwantem (Phenoxyethanol w dopuszczonym limicie do 1%).'
    ],
    cons: [
      'Hasło „100% bez chemii” jest fizycznie niemożliwe (woda i tłuszcze roślinne to również związki chemiczne).',
      'Obecność kompozycji zapachowej i alergenów (Parfum, Limonene, Linalool) może wywołać alergię kontaktową u cery wrażliwej.',
      'Złota pieczątka „Eko Gwarancja 2026” to własna grafika producenta bez audytu zewnętrznego (np. COSMOS).'
    ],
    layers: {
      chemia: {
        x: 50, y: 78,
        title: 'Mit „0% chemii” oraz naturalne alergeny zapachowe w INCI',
        text: 'Woda (H₂O), trójglicerydy w maśle shea i polifenole roślinne to w 100% związki chemiczne. Ponadto naturalne pochodzenie nie oznacza braku alergii: obecne na końcu składu Limonene i Linalool (z olejków cytrusowych i lawendowych) należą do najczęstszych alergenów kontaktowych w kosmetykach.',
        sourceSummary: 'Komisja Europejska w bazie CosIng klasyfikuje każdy składnik kosmetyczny wg struktury chemicznej i wymusza osobne wypisywanie 26+ potencjalnych alergenów zapachowych na etykiecie.',
        sourceLabel: 'Baza składników kosmetycznych CosIng (Komisja Europejska)',
        sourceUrl: 'https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-ingredient-database_en'
      },
      prawo: {
        x: 42, y: 46,
        title: 'Unijne kryteria prawdziwości i uczciwości oświadczeń',
        text: 'Rozporządzenie 655/2013 wymaga, aby deklaracje na kosmetykach były zgodne z prawdą i nie oczerniały bezpiecznych, legalnie dopuszczonych składników. Sugerowanie, że krem nie zawiera żadnych substancji chemicznych, narusza kryterium rzetelności przekazu.',
        sourceSummary: 'Prawo UE zakazuje na etykietach kosmetyków haseł niemożliwych do spełnienia oraz straszenia konsumenta legalnymi, przebadanymi toksykologicznie składnikami.',
        sourceLabel: 'Rozporządzenie Komisji (UE) nr 655/2013 (EUR-Lex)',
        sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2013/655/oj?locale=pl'
      },
      jakosc: {
        x: 76, y: 34,
        title: 'Własna „Eko Gwarancja” vs akredytowany standard COSMOS',
        text: 'Prawdziwy certyfikat kosmetyku naturalnego (np. COSMOS Organic, ECOCERT, Natrue) zawsze podaje nazwę niezależnej jednostki audytującej i jest możliwy do sprawdzenia w publicznej bazie. Złota naklejka bez nazwy instytucji to wyłącznie dekoracja.',
        sourceSummary: 'Publiczna wyszukiwarka standardu COSMOS pozwala w kilka sekund sprawdzić, czy dana marka faktycznie przeszła niezależny audyt surowców i fabryki.',
        sourceLabel: 'Oficjalna baza certyfikowanych kosmetyków COSMOS',
        sourceUrl: 'https://www.cosmos-standard.org/en/databases/'
      },
      grafika: {
        x: 24, y: 34,
        title: 'Zjawisko „green-cueing” (zielone bodźce wizualne)',
        text: 'Zestawienie zgaszonej zieleni, faktury niebielonego papieru, drewnianej zakrętki i liścia aloesu automatycznie uruchamia skojarzenie z bezpieczeństwem i ekologią, osłabiając czujność odbiorcy przy czytaniu składu INCI.',
        sourceSummary: 'Badania eksperymentalne pokazują, że zielona kolorystyka i eko-symbole na froncie sprawiają, iż konsumenci oceniają ten sam skład jako zdrowszy i delikatniejszy.',
        sourceLabel: 'Przegląd badań o green-cueing i health halo (PMC)',
        sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7400846/'
      }
    },
    glossary: [
      {
        term: 'Aqua (Woda oczyszczona – H₂O)',
        status: 'Baza i rozpuszczalnik',
        statusTone: 'sky',
        plainMeaning: 'Najczystszy dowód, że kosmetyk „bez chemii” nie istnieje. Stanowi zazwyczaj 60–80% kremu i odpowiada za nawodnienie warstwy rogowej naskórka.'
      },
      {
        term: 'Butyrospermum Parkii Butter (Masło shea)',
        status: 'Potwierdzone działanie emolientowe',
        statusTone: 'emerald',
        plainMeaning: 'Tłuszcz roślinny bogaty w kwasy oleinowy i stearynowy. Tworzy na powierzchni skóry delikatny film ograniczający odparowywanie wody (TEWL) i zmiękcza naskórek.'
      },
      {
        term: 'Phenoxyethanol (Fenoksyetanol)',
        status: 'Przebadany konserwant (max. 1%)',
        statusTone: 'indigo',
        plainMeaning: 'Syntetyczny konserwant chroniący krem z wodą przed namnażaniem groźnych bakterii i grzybów po włożeniu palca do słoiczka. Bezpieczny w stężeniu do 1% wg opinii SCCS.'
      },
      {
        term: 'Parfum, Limonene, Linalool',
        status: 'Uwaga: potencjalne alergeny',
        statusTone: 'amber',
        plainMeaning: 'Składniki zapachowe (często pozyskiwane z naturalnych olejków cytrusowych). Nadają przyjemny zapach, ale nie pielęgnują cery i mogą wywoływać podrażnienia.'
      }
    ],
    interactions: {
      title: 'Woda/humektanty + Emolient (masło shea) oraz utlenianie Limonene na powietrzu',
      text: 'Sama woda nałożona na twarz szybko wyparowuje; dopiero połączenie jej w emulsji z emolientem tłuszczowym (masłem shea) „zamyka” wilgoć w naskórku, dając trwałe nawilżenie. Z kolei naturalny Limonene w otwartym słoiczku reaguje z tlenem z powietrza, tworząc wodoronadtlenki – to właśnie one najłatwiej wiążą się z białkami skóry i wywołują reakcję alergiczną mimo „eko” etykiety.'
    },
    cheaperEquivalent: {
      title: 'Ten sam mechanizm bariery naskórkowej i niacynamidu w połowie ceny',
      text: 'Skóra rozpoznaje budowę cząsteczki, a nie logo i drewnianą nakrętkę. Zamiast płacić 55–70 zł za krem „PureBio”, identyczne zatrzymanie wody w naskórku (i mniejsze ryzyko alergii dzięki formule bezzapachowej) daje prosty krem drogeryjny lub apteczny z gliceryną, masłem shea, ceramidami lub niacynamidem (2–5%) za ok. 18–29 zł.'
    }
  },
  {
    id: 'suplement-neurocalm',
    mainCategory: 'suplementy',
    shortName: 'NeuroCalm Forte',
    name: 'Suplement „NeuroCalm Forte – Stop Stresowi”',
    category: '🧴 Suplementy diety',
    scientificPrinciple: 'Suplement diety podlega prawu żywnościowemu (powiadomienie GIS), nie przechodzi badań klinicznych skuteczności i nie ma prawa obiecywać leczenia chorób.',
    verdict: 'sciema',
    teaser: 'Widzisz to pudełko w relacji influencera z kodem -20% (bez oznaczenia #reklama). Biała szata graficzna z krzyżykiem przypomina lek i obiecuje „ulgę w nerwicy i bezsenności”. W składzie tlenek magnezu i melisa. Co sądzisz?',
    verdictHeadlineSciema: 'Brawo za czujność! Mimo „aptecznego” wyglądu to środek spożywczy z niedozwoloną obietnicą leczenia.',
    verdictHeadlineKupuje: 'Uwaga na efekt „pharma-look” – drobny napis na dole zdradza, że to suplement diety, a nie lek.',
    verdictSummary: 'Suplement może uzupełniać codzienną dietę w magnez, ale prawnie jest żywnością – nie przeszedł badań klinicznych wymaganych dla leków i nie może przypisywać sobie właściwości leczenia nerwicy.',
    pros: [
      'Zawiera łagodny surowiec roślinny (liść melisy) tradycyjnie kojarzony z relaksem.',
      'Posiada na dole wymagane ustawowo oznaczenie nazwy rodzajowej „Suplement diety”.'
    ],
    cons: [
      'Obietnica leczenia nerwicy i bezsenności łamie zakaz przypisywania żywności właściwości leczniczych.',
      'Zawiera słabo przyswajalny nieorganiczny tlenek magnezu oraz ekstrakt bez podanej standaryzacji (DER / % kwasu rozmarynowego).',
      'Promocja kodem rabatowym bez wyraźnego oznaczenia współpracy komercyjnej narusza wytyczne UOKiK.'
    ],
    layers: {
      chemia: {
        x: 50, y: 58,
        title: 'Niska rozpuszczalność tlenku magnezu i brak standaryzacji ekstraktu',
        text: 'Tlenek magnezu (MgO) jest popularny w kapsułkach, bo zajmuje mało miejsca, ale w wodzie jest praktycznie nierozpuszczalny i bardzo słabo się wchłania. Z kolei napis „ekstrakt z melisy” bez wskaźnika DER i standaryzacji nie mówi, ile realnie związków aktywnych znajduje się w porcji.',
        sourceSummary: 'Oceny naukowe EFSA wskazują, że działanie fizjologiczne zależy od biodostępnej dawki konkretnego związku, a nie samej obecności nazwy rośliny na pudełku.',
        sourceLabel: 'EFSA – Oświadczenia zdrowotne i ocena składników',
        sourceUrl: 'https://www.efsa.europa.eu/en/topics/topic/health-claims'
      },
      prawo: {
        x: 72, y: 84,
        title: 'Suplement diety to prawnie żywność – wystarczy powiadomienie GIS',
        text: 'Wprowadzenie suplementu na rynek nie wymaga przedstawienia badań klinicznych skuteczności w URPL – wystarczy elektroniczne powiadomienie Głównego Inspektora Sanitarnego (GIS). Prawo kategorycznie zabrania twierdzenia, że suplement zapobiega chorobom lub je leczy.',
        sourceSummary: 'Ustawa o bezpieczeństwie żywności i żywienia definiuje suplement wyłącznie jako środek spożywczy uzupełniający normalną dietę i zakazuje przypisywania mu cech leku.',
        sourceLabel: 'Ustawa o bezpieczeństwie żywności i żywienia (ISAP)',
        sourceUrl: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20061711225'
      },
      jakosc: {
        x: 34, y: 38,
        title: 'Deklaracja „Polecane przez ekspertów” bez wskazania badań',
        text: 'Hasło bez podania instytucji naukowej, liczebności próby i metodologii to slogan marketingowy. W rejestrze GIS sprawdzisz jedynie fakt zgłoszenia produktu do obrotu, a nie jego skuteczność terapeutyczną.',
        sourceSummary: 'Publiczny rejestr GIS pozwala zweryfikować status zgłoszenia suplementu, lecz samo wpisanie do wykazu nie oznacza potwierdzenia działania leczniczego.',
        sourceLabel: 'Rejestr powiadomień o suplementach diety (GIS)',
        sourceUrl: 'https://powiadomienia.gis.gov.pl/'
      },
      grafika: {
        x: 76, y: 24,
        title: 'Mimikra apteczna („pharma-washing”) i kryptoreklama z kodem',
        text: 'Czerwony krzyżyk, kliniczna biel, słowo „Forte” i mikroskopijny napis „Suplement diety” naśladują opakowania leków. Dodatkowo kod rabatowy influencera oznacza prowizję ze sprzedaży, co wymaga jasnego oznaczenia #reklama.',
        sourceSummary: 'Rekomendacje Prezesa UOKiK jednoznacznie stwierdzają, że publikacja kodu rabatowego przynoszącego korzyść twórcy musi być czytelnie oznaczona na początku przekazu jako reklama.',
        sourceLabel: 'Rekomendacje Prezesa UOKiK dot. influencer marketingu',
        sourceUrl: 'https://rekomendacje.uokik.gov.pl/'
      }
    },
    glossary: [
      {
        term: 'Tlenek magnezu (MgO)',
        status: 'Bardzo niska przyswajalność (~4%)',
        statusTone: 'amber',
        plainMeaning: 'Nieorganiczny związek magnezu. Choć w 100 mg proszku mieści aż 60 mg pierwiastka, organizm potrafi wchłonąć tylko znikomy ułamek tej ilości.'
      },
      {
        term: 'Ekstrakt z liści melisy (niestandaryzowany)',
        status: 'Nieznana zawartość substancji czynnej',
        statusTone: 'amber',
        plainMeaning: 'Wyciąg z ziela Melissa officinalis. Bez podania standaryzacji (np. na % kwasu rozmarynowego) każda partia surowca może mieć zupełnie inną moc działania.'
      }
    ],
    interactions: {
      title: 'Tlenek magnezu a kwasowość żołądka i kwas fitynowy z posiłku',
      text: 'Aby nieorganiczny tlenek magnezu w ogóle mógł się wchłonąć, musi najpierw przereagować z silnym kwasem solnym (HCl) w żołądku do rozpuszczalnego chlorku magnezu. U osób przyjmujących leki na zgagę (inhibitory pompy protonowej) lub popijających kapsułkę przy posiłku bogatym w fityniany (otręby, płatki) jego przyswajanie spada niemal do zera.'
    },
    cheaperEquivalent: {
      title: 'Lek OTC z solą organiczną + tradycyjny produkt leczniczy z melisy',
      text: 'Zamiast suplementu z Internetu za 59 zł, wielokrotnie wyższą pewność składu i niższą cenę (~20–25 zł łącznie) daje zarejestrowany lek OTC z mleczanem/cytrynianem magnezu oraz apteczny liść melisy w statusie tradycyjnego produktu leczniczego roślinnego (~7 zł za 30 saszetek o ściśle zbadanej gramaturze suszu).'
    }
  },
  {
    id: 'baton-fitzero',
    mainCategory: 'zywnosc',
    shortName: 'Baton FitZero*',
    name: 'Baton „FitZero* – 0% Dodanego Cukru”',
    category: '🥗 Żywność (Przekąski)',
    scientificPrinciple: 'Cukry proste z pasty daktylowej i syropów wywołują taki sam skok glukozy jak sacharoza, a kalorie porównujemy zawsze w kolumnie na 100 g.',
    verdict: 'sciema',
    teaser: 'Przekąska przy kasie: wielki napis „0% DODANEGO CUKRU” i „TYLKO 140 kcal!*”. Na odwrocie widzisz gwiazdkę: porcja to pół batona (30 g), a w 100 g jest aż 42 g cukrów z daktyli i agawy. Jak oceniasz tę etykietę?',
    verdictHeadlineSciema: 'Świetne oko! Kolumna na 100 g i pierwsze trzy składniki natychmiast demaskują trik z porcją.',
    verdictHeadlineKupuje: 'Zajrzyj na tył opakowania – cały baton ma 280 kcal i ponad 5 łyżeczek naturalnych cukrów prostych!',
    verdictSummary: 'Baton sprawdzi się jako szybkie paliwo węglowodanowe na szlaku górskim lub podczas biegu, ale przedstawianie go jako niskokalorycznej przekąski „zero” wykorzystuje nieuwagę kupującego.',
    pros: [
      'Nie zawiera rafinowanej białej sacharozy – słodki smak pochodzi z przetworzonych owoców.',
      'Wygodne źródło szybko przyswajalnej energii przy długotrwałym wysiłku fizycznym.'
    ],
    cons: [
      'Zaniżona sugerowana porcja na froncie: „140 kcal” dotyczy połowy batona (30 g), cały waży 60 g (280 kcal).',
      'Aż 42 g cukrów w 100 g produktu (ok. 25 g cukrów prostych w jednym batonie) z daktyli i syropu z agawy.',
      'Na trzecim miejscu w składzie znajduje się olej palmowy bogaty w nasycone kwasy tłuszczowe.'
    ],
    layers: {
      chemia: {
        x: 52, y: 74,
        title: 'Glukoza i fruktoza z daktyli oraz agawy to chemicznie nadal cukry proste',
        text: 'Cząsteczka glukozy lub fruktozy z pasty daktylowej i syropu z agawy ma identyczny wzór chemiczny (C₆H₁₂O₆) i kaloryczność (4 kcal/g) jak ta z cukiernicy. Zagęszczony syrop z agawy składa się nawet w 70–85% z wolnej fruktozy metabolizowanej w wątrobie.',
        sourceSummary: 'Eksperci żywieniowi NCEŻ podkreślają, że koncentraty owocowe i syropy roślinne dostarczają cukrów prostych, które należy wliczać do dziennego limitu spożycia cukrów.',
        sourceLabel: 'Narodowe Centrum Edukacji Żywieniowej (NCEŻ PZH)',
        sourceUrl: 'https://ncez.pzh.gov.pl/abc-zywienia/zasady-zdrowego-zywienia/jak-czytac-etykiety-produktow-spozywczych/'
      },
      prawo: {
        x: 74, y: 50,
        title: 'Warunki oświadczenia „bez dodatku cukrów” i obowiązek tabeli na 100 g',
        text: 'Jeśli produkt nie ma dosypanych mono- lub disacharydów ani środków słodzących, ale zawiera cukry z owoców, prawo wymaga dopisku „Zawiera naturalnie występujące cukry”. Ponieważ wielkość „porcji” ustala sam producent, prawo UE wymusza podawanie wartości w 100 g dla uczciwego porównania.',
        sourceSummary: 'Unijne rozporządzenie żywieniowe określa ścisłe progi dla haseł typu „bez cukru” (max. 0,5 g/100 g) w odróżnieniu od hasła „bez dodatku cukrów”.',
        sourceLabel: 'Rozporządzenie (WE) nr 1924/2006 – Załącznik (EUR-Lex)',
        sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2006/1924/oj?locale=pl'
      },
      jakosc: {
        x: 28, y: 74,
        title: 'Malejąca kolejność składników ujawnia prawdziwą bazę wyrobu',
        text: 'Zgodnie z art. 18 Rozporządzenia 1169/2011 składniki wymienia się zawsze w kolejności malejącej według masy użytej przy produkcji. Pierwsza trójka (pasta daktylowa, syrop z agawy, olej palmowy) dowodzi, że to wyrób cukierniczo-tłuszczowy.',
        sourceSummary: 'Przepis unijny gwarantuje, że zawsze na początku listy składników widzisz to, za co w największym stopniu płacisz.',
        sourceLabel: 'Rozporządzenie (UE) nr 1169/2011 ws. informacji o żywności',
        sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj?locale=pl'
      },
      grafika: {
        x: 28, y: 34,
        title: 'Efekt aureoli zdrowotnej (Health Halo) i kotwiczenie na liczbie 140',
        text: 'Sylwetka biegaczki, słowo „FitZero” i kontrastowy napis „0%” tworzą silną kotwicę poznawczą, przez którą mózg szacuje kaloryczność przekąski jako znacznie niższą niż w rzeczywistości.',
        sourceSummary: 'Badania konsumenckie wykazują, że hasła sportowe i „0%” na froncie prowadzą do niedoszacowania kaloryczności posiłku nawet o 30–40%.',
        sourceLabel: 'Badania nad efektem Health Halo na etykietach (PMC)',
        sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7400846/'
      }
    },
    glossary: [
      {
        term: 'Pasta daktylowa (45%)',
        status: 'Wysokie stężenie cukrów prostych',
        statusTone: 'amber',
        plainMeaning: 'Zmielone suszone daktyle. Choć dostarczają potasu i nieco błonnika, w ponad 60% składają się z glukozy i fruktozy.'
      },
      {
        term: 'Syrop z agawy',
        status: 'Zagęszczone źródło fruktozy',
        statusTone: 'amber',
        plainMeaning: 'Silnie przetworzony sok z agawy bogaty w fruktozę. Ma niski indeks glikemiczny, ale dostarcza tyle samo kalorii co cukier stołowy.'
      },
      {
        term: 'Olej palmowy',
        status: 'Tłuszcz nasycony (technologiczny)',
        statusTone: 'slate',
        plainMeaning: 'Tani tłuszcz stały zapobiegający kruszeniu się batona; podnosi kaloryczność i udział kwasów tłuszczowych nasyconych.'
      }
    ],
    interactions: {
      title: 'Cukry proste z daktyli bez osłony białka i nienasyconych tłuszczów',
      text: 'Rozdrobniona pasta daktylowa przy znikomej zawartości białka i przewadze syropów ulega błyskawicznemu trawieniu w jelicie cienkim. Glukoza gwałtownie przenika do krwi, wywołując szybki skok glikemii i wyrzut insuliny, po którym często następuje senność i ponowny głód. Dopiero połączenie węglowodanów z porcją białka (np. nabiałem) i całymi orzechami spowalnia opróżnianie żołądka i spłaszcza krzywą cukrową.'
    },
    cheaperEquivalent: {
      title: 'Zbilansowana przekąska z białkiem bez dopłaty za napis „Fit”',
      text: 'Zamiast batona 60 g za 8,99 zł, znacznie stabilniejszy poziom glukozy we krwi i 5-krotnie więcej pełnowartościowego białka zapewni kubeczek naturalnego jogurtu typu Skyr + garść płatków owsianych lub świeży owoc (koszt ok. 3,50–4,00 zł).'
    }
  },
  {
    id: 'woda-alkaline',
    mainCategory: 'zywnosc',
    shortName: 'Woda pH 9.5',
    name: 'Woda „Alkaline Detox pH 9.5” (14,99 zł)',
    category: '🥗 Żywność (Napoje)',
    scientificPrinciple: 'Kwas solny w żołądku (pH 1,5–2) natychmiast zobojętnia wodę alkaliczną, a stałe pH krwi (7,35–7,45) utrzymują płuca i nerki – nie butelka wody.',
    verdict: 'sciema',
    teaser: 'Designerska butelka wody za 14,99 zł z parametrem „pH 9.5” oraz hasłami „odkwasza organizm”, „usuwa toksyny” i zielonym znaczkiem „100% przyjazna planecie”. Jak oceniasz podstawy naukowe tych obietnic?',
    verdictHeadlineSciema: 'Znakomicie! Rozpoznajesz klasyczny „science-washing” połączony z niezweryfikowanym eko-hasłem.',
    verdictHeadlineKupuje: 'Z punktu widzenia fizjologii i chemii ta woda nawadnia dokładnie tak samo jak zwykła woda za ułamek ceny.',
    verdictSummary: 'Woda z butelki bezpiecznie ugasi pragnienie, ale u zdrowego człowieka nie zmienia pH krwi ani nie „detoksykuje” tkanek, natomiast ogólne deklaracje o przyjazności dla planety bez dowodu są ograniczane przez prawo UE.',
    pros: [
      'Czysta woda bez cukru, słodzików i kalorii – prawidłowo nawadnia organizm.'
    ],
    cons: [
      'Mit „odkwaszania organizmu”: pH krwi jest ściśle buforowane (7,35–7,45), a zasadową wodę zobojętnia sok żołądkowy.',
      'Za neutralizację i wydalanie zbędnych metabolitów („toksyn”) odpowiadają wątroba i nerki, a nie wysokie pH napoju.',
      'Hasło „100% przyjazna planecie” na jednorazowym plastiku i własny znaczek naruszają standardy Dyrektywy UE 2024/825.'
    ],
    layers: {
      chemia: {
        x: 50, y: 44,
        title: 'Bufory krwi (7,35–7,45) i zobojętnianie w żołądku',
        text: 'Woda alkaliczna ma bardzo niską pojemność buforową – w kontakcie z kwasem solnym w żołądku (pH 1,5–2,0) ulega błyskawicznemu zobojętnieniu. Gdyby jakikolwiek napój faktycznie zmienił pH krwi poza zakres 7,35–7,45, byłby to stan zagrożenia życia (kwasica lub zasadowica), przed którym chronią nas płuca i nerki.',
        sourceSummary: 'Podręczniki fizjologii klinicznej wyjaśniają, że zdrowy organizm utrzymuje stałe pH krwi za pomocą układu wodorowęglanowego, oddechu i pracy nerek niezależnie od pH wypijanej wody.',
        sourceLabel: 'Fizjologia równowagi kwasowo-zasadowej (NCBI Bookshelf)',
        sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK507807/'
      },
      prawo: {
        x: 50, y: 68,
        title: 'Zakaz gołosłownych eko-deklaracji (Dyrektywa UE 2024/825)',
        text: 'Unijna dyrektywa anty-greenwashingowa zakazuje ogólnych twierdzeń środowiskowych (jak „przyjazna planecie”, „eko”, „zielona”) bez udokumentowanej, wysokiej efektywności ekologicznej oraz zakazuje znaków zrównoważonego rozwoju nieopartych na certyfikacji strony trzeciej.',
        sourceSummary: 'Nowe przepisy UE chronią konsumentów przed ogólnikowymi hasłami ekologicznymi umieszczanymi na jednorazowych opakowaniach bez twardych dowodów.',
        sourceLabel: 'Dyrektywa (UE) 2024/825 ws. transformacji ekologicznej (EUR-Lex)',
        sourceUrl: 'https://eur-lex.europa.eu/eli/dir/2024/825/oj?locale=pl'
      },
      jakosc: {
        x: 74, y: 78,
        title: 'Znak „Eko-Planet Approved” vs oficjalny EU Ecolabel (ISO 14024)',
        text: 'Wymyślony na potrzeby etykiety okrągły znaczek nie posiada regulaminu, audytorów ani numeru licencji. Oficjalnym unijnym systemem oceny całego cyklu życia wyrobów jest EU Ecolabel oparty na normie ISO 14024.',
        sourceSummary: 'Oficjalna strona Komisji Europejskiej prezentuje kryteria naukowego audytu EU Ecolabel, odróżniającego certyfikację typu I od własnych grafik marketingowych.',
        sourceLabel: 'Komisja Europejska – System EU Ecolabel',
        sourceUrl: 'https://environment.ec.europa.eu/topics/circular-economy/eu-ecolabel_en'
      },
      grafika: {
        x: 34, y: 30,
        title: 'Strategia „science-washing” uzasadniająca 8-krotną marżę',
        text: 'Laboratoryjny krój pisma, symbol chemiczny „pH 9.5” w centralnym okręgu i medyczne słowo „Detox” tworzą aurę zaawansowanej technologii, która ma uzasadnić cenę 14,99 zł za zwykłą wodę.',
        sourceSummary: 'Oświadczenia o „detoksykacji” i „odkwaszaniu” przez wodę nie znajdują się w unijnym rejestrze zatwierdzonych oświadczeń zdrowotnych EFSA.',
        sourceLabel: 'EFSA – Ocena oświadczeń zdrowotnych na żywności',
        sourceUrl: 'https://www.efsa.europa.eu/en/topics/topic/health-claims'
      }
    },
    glossary: [
      {
        term: 'Woda o pH 9,5 (H₂O + śladowe jony wodorowęglanowe/wodorotlenkowe)',
        status: 'Zwykłe nawodnienie (brak efektu detoksu)',
        statusTone: 'sky',
        plainMeaning: 'Woda pitna o lekko zasadowym odczynie. Nawadnia komórki dokładnie tak samo jak zwykła woda mineralna lub wodociągowa.'
      }
    ],
    interactions: {
      title: 'Szkolna reakcja zobojętniania w żołądku: zasadowa woda + kwas solny (HCl)',
      text: 'Żołądek celowo utrzymuje silnie kwaśne środowisko (pH 1,5–2,0), ponieważ tylko w niskim pH enzym pepsyna trawi białka z pożywienia, a kwas niszczy połknięte drobnoustroje. Niewielka ilość jonów zasadowych z wody pH 9,5 natychmiast reaguje z HCl w żołądku, tworząc wodę i zwykłe sole chlorkowe – nie docierając w formie „zasadowej” do krwiobiegu.'
    },
    cheaperEquivalent: {
      title: 'Ta sama cząsteczka H₂O + realne minerały za mniej niż 2 zł',
      text: 'Zamiast 14,99 zł za „wodę detoks”, znacznie więcej realnych składników mineralnych (np. 150+ mg wapnia i 50+ mg magnezu w litrze) dostarcza zwykła polska woda średnio- lub wysokomineralizowana za ok. 1,80–2,50 zł, a do codziennego nawodnienia w zupełności wystarcza badana laboratoryjnie kranówka (~0,01 zł/l).'
    }
  },
  {
    id: 'mus-owocowy',
    mainCategory: 'zywnosc',
    shortName: 'Mus z E300/E440',
    name: 'Mus owocowy „Jabłko-Porzeczka” (z E300, E330, E440)',
    category: '🥗 Żywność (Test na chemofobię)',
    scientificPrinciple: 'Kod „E” to europejski identyfikator przebadanego składnika – E300 to witamina C, E440 to pektyny z jabłek, a Euroliść z kodem PL-EKO-01 to oficjalny certyfikat UE.',
    verdict: 'kupuje',
    teaser: 'Skromna saszetka bez haseł „superfood”. W składzie 99% przecierów owocowych oraz trzy kody: E440, E330 i E300, a obok zielony listek z gwiazdek i kodem PL-EKO-01. Czy obecność trzech symboli „E” powinna Cię zniechęcić?',
    verdictHeadlineKupuje: 'Doskonała ocena! Nie dałeś się złapać na lęk przed literą „E” – to rzetelny skład i prawdziwy certyfikat.',
    verdictHeadlineSciema: 'To częsta pułapka intuicji! Trzy groźnie brzmiące kody „E” to w rzeczywistości witamina C, kwas cytrynowy i pektyny z jabłek.',
    verdictSummary: 'Ten przykład przełamuje chemofobię: 99% składu to owoce, dodatki E pełnią tu naturalną rolę ochronną i żelującą, a Euroliść z numerem jednostki certyfikującej to jeden z najbardziej wiarygodnych znaków w prawie UE.',
    pros: [
      '99% przecierów owocowych bez dosypanego cukru i bez manipulacji wielkością porcji.',
      'Wszystkie trzy symbole E to bezpieczne, naturalnie występujące w owocach związki (E300 = witamina C, E440 = pektyny, E330 = kwas cytrynowy).',
      'Prawnie chroniony certyfikat rolnictwa ekologicznego UE (Euroliść) z weryfikowalnym kodem PL-EKO-01.'
    ],
    cons: [
      'Forma gładkiego przecieru dostarcza naturalnych cukrów szybciej niż gryzienie całego surowego jabłka (warto traktować mus jako wygodną przekąskę w ruchu, a nie zamiennik wszystkich całych owoców).',
      'Wielowarstwowa saszetka z nakrętką generuje więcej odpadów opakowaniowych niż świeże owoce.'
    ],
    layers: {
      chemia: {
        x: 50, y: 56,
        title: 'Rozszyfrowanie E300, E330 i E440 – chemia obecna w każdym jabłku',
        text: 'Litera „E” oznacza „Europa” – potwierdza, że substancja przeszła rygorystyczną ocenę toksykologiczną EFSA. E300 to kwas L-askorbinowy (witamina C), E330 to kwas cytrynowy, a E440 to pektyny (rozpuszczalny błonnik z owoców). Gdyby producent wpisał ich pełne nazwy słowne zamiast kodów E, skład brzmiałby swojsko, choć chemicznie byłby identyczny.',
        sourceSummary: 'Panel naukowy EFSA regularnie weryfikuje bezpieczeństwo każdego dodatku z listy E i potwierdza pełne bezpieczeństwo kwasu askorbinowego oraz pektyn w żywności.',
        sourceLabel: 'EFSA – Unijny system oceny dodatków do żywności (E)',
        sourceUrl: 'https://www.efsa.europa.eu/en/topics/topic/food-additives'
      },
      prawo: {
        x: 30, y: 40,
        title: 'Uczciwe podanie funkcji technologicznej dodatku (Rozp. 1333/2008)',
        text: 'Prawo UE wymaga podania roli pełnionej przez dodatek (np. „przeciwutleniacz”, „substancja żelująca”) oraz jego nazwy lub numeru E. Producent zastosował przejrzysty zapis procentowy owoców (75% + 24%) i nie użył wprowadzających w błąd haseł.',
        sourceSummary: 'Rozporządzenie 1333/2008 dopuszcza stosowanie dodatków wyłącznie wtedy, gdy są bezpieczne, technologicznie uzasadnione i nie wprowadzają konsumenta w błąd.',
        sourceLabel: 'Rozporządzenie (WE) nr 1333/2008 ws. dodatków do żywności',
        sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2008/1333/oj?locale=pl'
      },
      jakosc: {
        x: 72, y: 78,
        title: 'Euroliść + kod PL-EKO-01 – certyfikat z twardym nadzorem',
        text: 'Zielony liść z 12 białych gwiazdek jest prawnie zastrzeżony w całej Unii. Musi mu towarzyszyć kod upoważnionej jednostki kontrolnej (np. PL-EKO-01) oraz miejsce uprawy surowców – co gwarantuje coroczne kontrole gospodarstw i przetwórni.',
        sourceSummary: 'Rozporządzenie 2018/848 nakłada surowe kary za bezprawne użycie Euroliścia i wymaga min. 95% składników rolnych z certyfikowanych upraw ekologicznych.',
        sourceLabel: 'Rozporządzenie (UE) 2018/848 ws. produkcji ekologicznej',
        sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2018/848/oj?locale=pl'
      },
      grafika: {
        x: 50, y: 24,
        title: 'Transparentny projekt etykiety bez manipulacji emocjami',
        text: 'Kontrast dla „PureBio” i „FitZero”: stonowane opakowanie bez złotych medali i bez straszenia „chemią” okazuje się najbardziej rzetelne merytorycznie po odczytaniu składu.',
        sourceSummary: 'Wykaz polskich jednostek certyfikujących (PL-EKO-01 do PL-EKO-13) jest jawny i nadzorowany państwowo przez Inspekcję JHARS.',
        sourceLabel: 'IJHARS – Oficjalny wykaz jednostek certyfikujących PL-EKO',
        sourceUrl: 'https://www.gov.pl/web/ijhars/jednostki-certyfikujace'
      }
    },
    glossary: [
      {
        term: 'E300 – Kwas L-askorbinowy (Witamina C)',
        status: 'Bezpieczny przeciwutleniacz (EFSA)',
        statusTone: 'emerald',
        plainMeaning: 'Zwykła witamina C. Chroni przetarte owoce przed utlenianiem (ciemnieniem i utratą naturalnego aromatu) w kontakcie z tlenem.'
      },
      {
        term: 'E440 – Pektyny owocowe',
        status: 'Naturalny błonnik rozpuszczalny',
        statusTone: 'emerald',
        plainMeaning: 'Polisacharydy pozyskiwane głównie z wytłoków jabłkowych i skórek cytrusów (tych samych, których używa się w domowych konfiturach). Wiążą wodę i zagęszczają mus.'
      },
      {
        term: 'E330 – Kwas cytrynowy',
        status: 'Naturalny regulator kwasowości',
        statusTone: 'sky',
        plainMeaning: 'Organiczny kwas występujący naturalnie w cytrynach i porzeczkach (oraz w każdej komórce człowieka w cyklu Krebsa). Utrzymuje właściwe pH musu.'
      }
    ],
    interactions: {
      title: 'Jak E300 (witamina C), E330 i E440 (pektyny) współpracują w musie?',
      text: 'Po przetarciu jabłka uwalnia się enzym oksydaza polifenolowa, który w obecności tlenu szybko zmienia polifenole w brązowe barwniki (dlatego przekrojone jabłko ciemnieje). Kwas askorbinowy (E300) oddaje elektrony i cofa proces utleniania, a kwas cytrynowy (E330) lekko obniża pH – co jednocześnie hamuje ten enzym oraz zmniejsza odpychanie ujemnie naładowanych łańcuchów pektyn (E440), pozwalając im związać wodę w aksamitny mus bez dosypywania cukru!'
    },
    cheaperEquivalent: {
      title: 'Marka własna z tym samym składem lub świeże jabłko (pełna matryca błonnika)',
      text: 'Porównując musy dla dzieci i dorosłych, patrz na % owoców i certyfikat, a nie na licencjonowaną postać z kreskówki na froncie (ten sam skład 100% owoców + E300 kosztuje ~2,30 zł zamiast ~5,50 zł). A najtańszym „zamiennikiem” o niższym indeksie glikemicznym pozostaje całe jabłko (~0,80 zł).'
    }
  }
];

/* =========================================================================
   2. BAZA DANYCH SKANERA: LEKI (ChPL) ORAZ CERTYFIKATY (KTO PRZYZNAJE + REJESTRY)
   ========================================================================= */
const SCANNER_DRUGS = [
  {
    id: 'magnelek-b6',
    name: 'MagneLek B6 (tabletki powlekane – Lek OTC)',
    barcode: '5909990012345',
    status: 'Produkt leczniczy (OTC)',
    statusType: 'lek',
    activeSubstance: 'Magnezu mleczan dwuwodny (48 mg jonów Mg²⁺) + Pirydoksyny chlorowodorek (wit. B6 – 5 mg)',
    storageTemp: 'Przechowywać w temperaturze poniżej 25°C, w oryginalnym blistrze w celu ochrony przed wilgocią.',
    dosage: 'Dorośli: zwykle 6 do 8 tabletek na dobę w 2–3 dawkach podzielonych podczas posiłku, popijając wodą.',
    contraindications: 'Ciężka niewydolność nerek (klirens kreatyniny < 30 ml/min), hipermagnezemia, blok przedsionkowo-komorowy, jednoczesne stosowanie lewodopy bez inhibitora. Zachować 2–3 h odstępu od tetracyklin i żelaza.',
    genericNote: 'Każdy lek OTC z tą samą dawką jonów Mg²⁺ z soli organicznej (mleczan/cytrynian) i 5 mg pirydoksyny ma potwierdzoną równoważność terapeutyczną.',
    pros: [
      'Potwierdzona w rejestrze URPL dawka jonów magnezu i kontrola jakości każdej serii (GMP).',
      'Synergia soli organicznej z witaminą B6 zwiększającą transport magnezu do komórek.'
    ],
    cons: [
      'Wymaga uważnego przeczytania przeciwwskazań w ulotce (szczególnie przy chorobach nerek).',
      'Pełna dawka lecznicza jest rozłożona na kilka tabletek w ciągu dnia.'
    ],
    sourceLabel: 'Wyszukaj w Rejestrze Produktów Leczniczych (URPL)',
    sourceUrl: 'https://rejestry.ezdrowie.gov.pl/rpl/search/public'
  },
  {
    id: 'ibuprofen-400',
    name: 'Ibuprofen 400 mg (kapsułki miękkie – Lek OTC)',
    barcode: '5909990054321',
    status: 'Produkt leczniczy (OTC)',
    statusType: 'lek',
    activeSubstance: 'Ibuprofen (Ibuprofenum) – 400 mg (niesteroidowy lek przeciwzapalny – NLPZ)',
    storageTemp: 'Przechowywać w temperaturze poniżej 25°C. Nie przechowywać w wilgotnej łazience ani w nagrzanym aucie.',
    dosage: 'Dorośli i młodzież > 12 lat: 1 kapsułka (400 mg) co 4–6 h po posiłku. Maksymalnie 1200 mg (3 kapsułki) na dobę bez konsultacji lekarskiej.',
    contraindications: 'Choroba wrzodowa żołądka/dwunastnicy, alergia na NLPZ (np. kwas acetylosalicylowy), ciężka niewydolność nerek, wątroby lub serca, III trymestr ciąży. Nie łączyć z innymi lekami z grupy NLPZ!',
    genericNote: 'Uwaga na dublowanie dawki: wiele leków „na zatoki”, „na migrenę” i „na przeziębienie” zawiera tę samą cząsteczkę ibuprofenu pod różnymi nazwami handlowymi.',
    pros: [
      'Przebadane klinicznie działanie przeciwbólowe, przeciwgorączkowe i przeciwzapalne.',
      'Ściśle określona dawka maksymalna i pełna ulotka interakcji lekowych w ChPL.'
    ],
    cons: [
      'Może podrażniać błonę śluzową żołądka i wchodzi w interakcje z lekami przeciwzakrzepowymi oraz na nadciśnienie.',
      'Łatwo o przypadkowe przedawkowanie przy łączeniu dwóch różnych nazw handlowych z ibuprofenem.'
    ],
    sourceLabel: 'Wyszukaj w Rejestrze Produktów Leczniczych (URPL)',
    sourceUrl: 'https://rejestry.ezdrowie.gov.pl/rpl/search/public'
  },
  {
    id: 'melatonina-lek',
    name: 'Melatonina 3 mg (tabletki – Lek OTC)',
    barcode: '5909990077889',
    status: 'Produkt leczniczy (OTC)',
    statusType: 'lek',
    activeSubstance: 'Melatonina (Melatoninum) – 3 mg (neurohormon regulujący rytm dobowy)',
    storageTemp: 'Przechowywać poniżej 25°C w szczelnie zamkniętym opakowaniu, chronić przed światłem.',
    dosage: 'Przy zmianie stref czasowych lub pracy zmianowej: zwykle 1 tabletka na ok. 1 godzinę przed planowanym snem.',
    contraindications: 'Ciąża i karmienie piersią, choroby autoimmunologiczne i niewydolność wątroby, spożycie alkoholu (znosi działanie leku). Nie prowadzić pojazdów po przyjęciu.',
    genericNote: 'W badaniach rynkowych suplementów z melatoniną zdarzały się wahania realnej zawartości – status leku OTC gwarantuje dokładne 3 mg w każdej tabletce.',
    pros: [
      'Gwarantowana laboratoryjnie stała dawka 3 mg potwierdzona badaniami stabilności.',
      'Udokumentowana skuteczność w zaburzeniach rytmu dobowego (jet-lag, praca zmianowa).'
    ],
    cons: [
      'Może wywoływać senność poranną i osłabiać koncentrację za kierownicą.',
      'Nie leczy przyczyn wtórnej bezsenności wynikającej np. z nadmiernej ekspozycji na niebieskie światło.'
    ],
    sourceLabel: 'Wyszukaj w Rejestrze Produktów Leczniczych (URPL)',
    sourceUrl: 'https://rejestry.ezdrowie.gov.pl/rpl/search/public'
  },
  {
    id: 'neurocalm-scan',
    name: 'NeuroCalm Forte (Suplement diety – kontrast prawny)',
    barcode: '5901234999001',
    status: 'Suplement diety (Żywność – GIS)',
    statusType: 'suplement',
    activeSubstance: 'Tlenek magnezu (niska przyswajalność) + niestandaryzowany ekstrakt z liści melisy',
    storageTemp: 'Przechowywać w suchym miejscu w temperaturze pokojowej (15–25°C), poza zasięgiem małych dzieci.',
    dosage: 'Zalecana dzienna porcja spożycia wg producenta: 1 kapsułka. Uwaga: dla żywności nie istnieje „dawkowanie lecznicze”.',
    contraindications: 'Brak zatwierdzonej przez URPL ulotki ChPL i badań interakcji lekowych. Przy stosowaniu leków uspokajających skonsultuj skład z farmaceutą.',
    genericNote: 'Zanim kupisz drogi suplement „na układ nerwowy”, sprawdź formę chemiczną soli (unikaj tlenku magnezu) i zweryfikuj, czy istnieje tańszy lek OTC.',
    pros: [
      'Zgłoszony jako środek spożywczy do rejestru GIS – może stanowić proste uzupełnienie diety.'
    ],
    cons: [
      'Nie przeszedł badań klinicznych skuteczności przed wprowadzeniem do sprzedaży.',
      'Słabo przyswajalna sól nieorganiczna (MgO) i brak informacji o standaryzacji ekstraktu roślinnego.'
    ],
    sourceLabel: 'Sprawdź zgłoszenie w Rejestrze Powiadomień GIS',
    sourceUrl: 'https://powiadomienia.gis.gov.pl/'
  }
];

const SCANNER_CERTS = [
  {
    id: 'cert-eurolisc',
    name: 'Euroliść (Oficjalne logo produkcji ekologicznej UE)',
    badgeType: 'official',
    verdictLabel: 'Prawnie chroniony certyfikat Unii Europejskiej',
    issuerAndControl: 'Upoważnione, akredytowane jednostki certyfikujące (norma ISO/IEC 17065) działające w Polsce pod państwowym nadzorem Inspekcji Jakości Handlowej Artykułów Rolno-Spożywczych (IJHARS) oraz Komisji Europejskiej.',
    registryHowTo: 'Znajdź obowiązkowy kod bezpośrednio pod listkiem (w Polsce od PL-EKO-01 do PL-EKO-13) i sprawdź ważność certyfikatu producenta w wykazie IJHARS / unijnej bazie TRACES. Brak kodu pod listkiem oznacza naruszenie przepisów!',
    registryBtnLabel: 'Sprawdź kody PL-EKO w wykazie IJHARS',
    registryUrl: 'https://www.gov.pl/web/ijhars/jednostki-certyfikujace',
    meaning: 'Gwarantuje, że co najmniej 95% składników pochodzenia rolniczego powstało w kontrolowanych gospodarstwach ekologicznych (bez syntetycznych pestycydów i GMO, z coroczną inspekcją na miejscu).',
    pros: [
      'Coroczne fizyczne audyty u rolnika i przetwórcy oraz surowe sankcje prawne za nadużycia.',
      'Zawsze powiązany z konkretnym kodem jednostki kontrolującej (np. PL-EKO-01) i oznaczeniem pochodzenia surowców.'
    ],
    cons: [
      'Dotyczy metody uprawy, a nie kaloryczności – ekologiczny cukier trzcinowy lub syrop z agawy to chemicznie nadal cukier!',
      'Aparat telefonu może pomylić zielony listek marketingowy z Euroliściem – zawsze weryfikuj obecność kodu PL-EKO-XX.'
    ],
    sourceLabel: 'Rozporządzenie (UE) 2018/848 / Komisja Europejska',
    sourceUrl: 'https://agriculture.ec.europa.eu/farming/organic-farming/organic-logo_pl',
    svg: `<svg viewBox="0 0 120 80" class="w-24 h-16"><rect x="12" y="8" width="96" height="54" rx="6" fill="#65a30d"/><path d="M34 45 C46 18, 76 16, 92 28 C78 48, 52 52, 34 45 Z" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="4 3.5"/><text x="60" y="75" text-anchor="middle" font-size="9" font-weight="800" fill="#365314">PL-EKO-01</text></svg>`
  },
  {
    id: 'cert-ecolabel',
    name: 'EU Ecolabel (Unijna Stokrotka Środowiskowa)',
    badgeType: 'official',
    verdictLabel: 'Oficjalne oznakowanie środowiskowe UE (ISO 14024)',
    issuerAndControl: 'Komisja Europejska oraz niezależne jednostki krajowe (w Polsce oficjalną jednostką przyznającą i kontrolującą jest Polskie Centrum Badań i Certyfikacji – PCBC S.A.).',
    registryHowTo: 'Odszukaj na opakowaniu ramkę z numerem licencji w formacie UE (np. PL/030/001) i wpisz go lub nazwę produktu w publicznym katalogu ECAT prowadzonym przez Komisję Europejską.',
    registryBtnLabel: 'Zweryfikuj licencję w katalogu EU Ecolabel (ECAT)',
    registryUrl: 'https://environment.ec.europa.eu/topics/circular-economy/eu-ecolabel/eu-ecolabel-products-and-services_en',
    meaning: 'Naukowy certyfikat środowiskowy typu I (ISO 14024) dla detergentów, kosmetyków spłukiwanych, papieru i tekstyliów – ocenia ślad środowiskowy w całym cyklu życia wyrobu.',
    pros: [
      'Niezależna weryfikacja laboratoryjna biodegradowalności, toksyczności wodnej i możliwości recyklingu opakowania.',
      'Publicznie dostępne, rygorystyczne kryteria naukowe aktualizowane przez ekspertów UE.'
    ],
    cons: [
      'Nie jest przyznawany dla żywności ani produktów leczniczych.',
      'Potwierdza niski wpływ na środowisko, ale osoby z alergią skórną nadal muszą sprawdzić listę składników INCI.'
    ],
    sourceLabel: 'Komisja Europejska – EU Ecolabel',
    sourceUrl: 'https://environment.ec.europa.eu/topics/circular-economy/eu-ecolabel_en',
    svg: `<svg viewBox="0 0 120 80" class="w-24 h-16"><rect x="8" y="6" width="104" height="68" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="2"/><circle cx="60" cy="34" r="16" fill="#0284c7"/><text x="60" y="39" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">ε</text><text x="60" y="63" text-anchor="middle" font-size="9" font-weight="800" fill="#166534">EU ECOLABEL</text></svg>`
  },
  {
    id: 'cert-cosmos',
    name: 'COSMOS Organic / COSMOS Natural',
    badgeType: 'official',
    verdictLabel: 'Niezależny międzynarodowy standard kosmetyczny',
    issuerAndControl: 'Stowarzyszenie non-profit COSMOS-standard AISBL (założone przez 5 organizacji: ECOCERT, BDIH, Cosmebio, ICEA oraz Soil Association) – kontrolę prowadzą akredytowani audytorzy zewnętrzni.',
    registryHowTo: 'Sprawdź obowiązkowy podpis jednostki bezpośrednio pod znakiem (np. „certified by Ecocert Greenlife”) i wyszukaj nazwę kosmetyku lub producenta w otwartej bazie COSMOS.',
    registryBtnLabel: 'Wyszukaj kosmetyk w oficjalnej bazie COSMOS',
    registryUrl: 'https://www.cosmos-standard.org/en/databases/',
    meaning: 'Potwierdza ściśle określony udział surowców pochodzenia naturalnego i organicznego (dla COSMOS Organic min. 95% składników roślinnych z upraw eko) oraz zieloną chemię procesów produkcyjnych.',
    pros: [
      'Coroczny niezależny audyt receptury, dokumentacji surowcowej oraz linii produkcyjnej.',
      'Skutecznie odróżnia prawdziwe kosmetyki organiczne od słoiczków z samym napisem „Bio/Natural” na froncie.'
    ],
    cons: [
      'Certyfikowany kosmetyk organiczny może legalnie zawierać naturalne olejki eteryczne (np. Limonene, Linalool), które potrafią uczulać.',
      'Brak płatnego logo COSMOS nie oznacza złego kosmetyku – wiele świetnych, tanich kremów aptecznych nie ubiega się o certyfikację.'
    ],
    sourceLabel: 'COSMOS-standard AISBL',
    sourceUrl: 'https://www.cosmos-standard.org/',
    svg: `<svg viewBox="0 0 120 80" class="w-24 h-16"><rect x="8" y="6" width="104" height="68" rx="10" fill="#ecfeff" stroke="#67e8f9" stroke-width="2"/><circle cx="60" cy="34" r="17" fill="#0f766e"/><text x="60" y="37" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff">COSMOS</text><text x="60" y="63" text-anchor="middle" font-size="8.5" font-weight="800" fill="#115e59">ORGANIC CERT</text></svg>`
  },
  {
    id: 'cert-teraz-polska',
    name: 'Godło Promocyjne „Teraz Polska”',
    badgeType: 'verified',
    verdictLabel: 'Godło Konkursowe Jakości Rynkowej (nie eko-certyfikat)',
    issuerAndControl: 'Fundacja Polskiego Godła Promocyjnego – oceny dokonują niezależne komisje ekspertów branżowych, a laureatów zatwierdza Kapituła Konkursu.',
    registryHowTo: 'Wpisz nazwę firmy lub nagrodzonego produktu w oficjalnym Katalogu Laureatów na stronie Fundacji, aby sprawdzić, czy licencja na posługiwanie się godłem jest aktualna.',
    registryBtnLabel: 'Sprawdź w Katalogu Laureatów Teraz Polska',
    registryUrl: 'https://terazpolska.pl/pl/laureaci',
    meaning: 'Prestiżowe wyróżnienie promocyjno-rynkowe dla polskich produktów, usług i innowacji wyróżniających się konkurencyjnością i jakością wykonania.',
    pros: [
      'Przejrzysta, wieloetapowa procedura konkursowa prowadzona przez zewnętrzną fundację, a nie własny dział graficzny firmy.',
      'Łatwa weryfikacja aktualnych laureatów w publicznym wykazie online.'
    ],
    cons: [
      'To godło jakości rynkowej i pochodzenia – NIE jest certyfikatem rolnictwa ekologicznego, dietetycznym ani medycznym!',
      'Produkt ze znakiem „Teraz Polska” (np. kabanosy czy słodycze) nadal trzeba ocenić pod kątem tabeli na 100 g i składu.'
    ],
    sourceLabel: 'Fundacja Polskiego Godła Promocyjnego',
    sourceUrl: 'https://terazpolska.pl/',
    svg: `<svg viewBox="0 0 120 80" class="w-24 h-16"><rect x="4" y="4" width="112" height="72" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/><path d="M18 22 H102 V38 H18 Z" fill="#ffffff"/><path d="M18 38 H102 V54 H18 Z" fill="#dc2626"/><text x="60" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">TERAZ</text><text x="60" y="50" text-anchor="middle" font-size="11" font-weight="900" fill="#ffffff">POLSKA</text><text x="60" y="67" text-anchor="middle" font-size="7" font-weight="700" fill="#64748b">GODŁO PROMOCYJNE</text></svg>`
  },
  {
    id: 'cert-wlasny',
    name: 'Znak własny (np. „Eko Gwarancja / 100% Bio Nature”)',
    badgeType: 'caution',
    verdictLabel: 'Dekoracja marketingowa producenta – brak audytu',
    issuerAndControl: 'Nikt niezależny – grafikę projektuje i umieszcza na opakowaniu sam producent (lub agencja reklamowa) bez zewnętrznej kontroli laboratoryjnej.',
    registryHowTo: 'Brak numeru licencji i brak jakiegokolwiek publicznego rejestru! Gdy na znaczku nie ma nazwy akredytowanej jednostki ani kodu (jak PL-EKO), zignoruj logo i sprawdź przepisy anty-greenwashingowe.',
    registryBtnLabel: 'Zobacz zakaz własnych eko-znaczków (Dyrektywa UE 2024/825)',
    registryUrl: 'https://eur-lex.europa.eu/eli/dir/2024/825/oj?locale=pl',
    meaning: 'Autorska ilustracja przypominająca medal lub pieczęć jakości, mająca wywołać efekt zaufania bez ponoszenia rygorów niezależnej certyfikacji.',
    pros: [
      'Sam produkt w środku nie musi być zły – należy po prostu całkowicie pominąć znaczek i przeczytać skład z tyłu opakowania.'
    ],
    cons: [
      'Zero zewnętrznej kontroli i brak jawnych kryteriów naukowych.',
      'Szczególnie zdradliwe dla skanerów obrazu w telefonie (wizualnie przypomina prawdziwe logo ekologiczne).',
      'Stosowanie własnych znaków zrównoważonego rozwoju bez certyfikacji zewnętrznej jest zakazywane na mocy Dyrektywy UE 2024/825.'
    ],
    sourceLabel: 'Urząd Ochrony Konkurencji i Konsumentów (UOKiK)',
    sourceUrl: 'https://uokik.gov.pl/',
    svg: `<svg viewBox="0 0 120 80" class="w-24 h-16"><rect x="8" y="6" width="104" height="68" rx="10" fill="#fffbeb" stroke="#fcd34d" stroke-width="2"/><circle cx="60" cy="40" r="24" fill="#fbbf24" stroke="#b45309" stroke-width="2" stroke-dasharray="4 3"/><text x="60" y="38" text-anchor="middle" font-size="8" font-weight="900" fill="#78350f">EKO</text><text x="60" y="48" text-anchor="middle" font-size="6.5" font-weight="800" fill="#78350f">GWARANCJA</text></svg>`
  }
];

/* =========================================================================
   3. BAZA 12 PYTAŃ QUIZOWYCH (Krótkie, mocne puenty w stylu Duolingo + linki)
   ========================================================================= */
const CATEGORY_LABELS = {
  chemia: 'Chemia bez strachu',
  odzywianie: 'Żywienie i pułapki w tabelach',
  prawo: 'Prawo, badania i certyfikaty'
};

const QUESTIONS = [
  // Kategoria: Chemia bez strachu
  {
    id: 1,
    category: 'chemia',
    type: 'Jednokrotny wybór',
    question: 'W składzie musu owocowego widzisz dodatek E300. Co dokładnie kryje się pod tym kodem?',
    options: [
      'Syntetyczny konserwant zakazany w żywności dla dzieci.',
      'Kwas L-askorbinowy, czyli witamina C chroniąca owoce przed utlenianiem.',
      'Sztuczny barwnik azowy.'
    ],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Kod „E” to europejski numer substancji przebadanej przez EFSA, a nie synonim trucizny. E300 to zwykła witamina C, która hamuje brązowienie przetartych owoców.',
    source: 'EFSA – Baza dodatków do żywności (E)',
    sourceUrl: 'https://www.efsa.europa.eu/en/topics/topic/food-additives'
  },
  {
    id: 2,
    category: 'chemia',
    type: 'Prawda / Mit',
    question: 'Woda alkaliczna o pH 9,5 skutecznie „odkwasza krew” i usuwa toksyny z organizmu.',
    options: ['Prawda', 'Mit'],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Kwas solny w żołądku (pH 1,5–2) natychmiast zobojętnia zasadową wodę. Stałe pH krwi (7,35–7,45) utrzymują płuca i nerki, a nie pH napoju.',
    source: 'Fizjologia równowagi kwasowo-zasadowej (NCBI)',
    sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK507807/'
  },
  {
    id: 3,
    category: 'chemia',
    type: 'Prawda / Mit',
    question: 'Naturalne składniki roślinne w kosmetykach są zawsze bezpieczniejsze i rzadziej uczulają niż związki syntetyczne.',
    options: ['Prawda', 'Mit'],
    correctIndex: 1,
    explanation: 'Zasada naukowa: O działaniu i ryzyku alergii decyduje budowa cząsteczki oraz jej dawka, a nie pochodzenie. Naturalne olejki eteryczne (np. Limonene) po utlenieniu należą do częstych alergenów skórnych.',
    source: 'Baza składników kosmetycznych CosIng (KE)',
    sourceUrl: 'https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-ingredient-database_en'
  },
  {
    id: 4,
    category: 'chemia',
    type: 'Jednokrotny wybór',
    question: 'Dlaczego w lekach z magnezem często łączy się organiczny mleczan magnezu z witaminą B6 zamiast samego tlenku magnezu?',
    options: [
      'Wyłącznie dla ładniejszego smaku tabletki.',
      'Sól organiczna dobrze rozpuszcza się w wodzie, a witamina B6 zwiększa wchłanianie i transport jonów Mg²⁺ do komórek.',
      'Tlenek magnezu jest prawnie zakazany w Europie.'
    ],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Nieorganiczny tlenek magnezu wchłania się tylko w ok. 4%, podczas gdy rozpuszczalny mleczan w parze z pirydoksyną (B6) zapewnia wielokrotnie wyższą biodostępność komórkową.',
    source: 'Przegląd biodostępności soli magnezu (PubMed Central)',
    sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6683096/'
  },

  // Kategoria: Żywienie i pułapki w tabelach
  {
    id: 5,
    category: 'odzywianie',
    type: 'Jednokrotny wybór',
    question: 'Na batonie widnieje hasło „Bez dodatku cukru”. Co to oznacza dla poziomu glukozy we krwi?',
    options: [
      'Baton ma 0 g cukrów i nie podnosi glukozy.',
      'Nie dosypano sacharozy, ale produkt może zawierać ponad 40% cukrów prostych z pasty daktylowej lub syropu z agawy.',
      'Baton zawiera wyłącznie białko i błonnik.'
    ],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Cząsteczki glukozy i fruktozy z rozdrobnionych daktyli podnoszą glikemię tak samo jak zwykły cukier. Zawsze sprawdzaj wiersz „w tym cukry” w tabeli na 100 g.',
    source: 'Rozporządzenie (WE) nr 1924/2006 (EUR-Lex)',
    sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2006/1924/oj?locale=pl'
  },
  {
    id: 6,
    category: 'odzywianie',
    type: 'Jednokrotny wybór',
    question: 'W jakiej kolejności prawo nakazuje wymieniać składniki na etykiecie żywności?',
    options: [
      'Alfabetycznej.',
      'Malejącej – od składnika o największej masie do tego, którego użyto najmniej.',
      'Dowolnej, wybranej przez dział marketingu.'
    ],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Pierwsze 3 pozycje na liście stanowią główną masę produktu. W kosmetykach (INCI) zasada malejąca obowiązuje powyżej 1%, a składniki poniżej 1% mogą stać w dowolnej kolejności.',
    source: 'Rozporządzenie (UE) nr 1169/2011 (EUR-Lex)',
    sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj?locale=pl'
  },
  {
    id: 7,
    category: 'odzywianie',
    type: 'Prawda / Mit',
    question: 'Produkt oznaczony jako „Light” jest z definicji niskokaloryczny.',
    options: ['Prawda', 'Mit'],
    correctIndex: 1,
    explanation: 'Zasada naukowa: „Light” oznacza jedynie obniżenie kalorii lub np. tłuszczu o min. 30% względem wersji bazowej. Majonez czy ser „light” nadal może dostarczać ponad 350 kcal w 100 g.',
    source: 'Rozporządzenie (WE) nr 1924/2006 (EUR-Lex)',
    sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2006/1924/oj?locale=pl'
  },
  {
    id: 8,
    category: 'odzywianie',
    type: 'Jednokrotny wybór',
    question: 'Która wartość na opakowaniu pozwala rzetelnie porównać dwa batony lub jogurty przy półce?',
    options: [
      'Kalorie „w 1 porcji” na froncie opakowania.',
      'Obowiązkowa kolumna wartości odżywczych w 100 g lub 100 ml.',
      'Wielkość czcionki napisu „Fit”.'
    ],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Wielkość „sugerowanej porcji” ustala sam producent (często dzieląc baton na pół). Tylko przeliczenie na 100 g daje wspólny mianownik dla każdego produktu.',
    source: 'Narodowe Centrum Edukacji Żywieniowej (NCEŻ)',
    sourceUrl: 'https://ncez.pzh.gov.pl/abc-zywienia/zasady-zdrowego-zywienia/jak-czytac-etykiety-produktow-spozywczych/'
  },

  // Kategoria: Prawo, badania i certyfikaty
  {
    id: 9,
    category: 'prawo',
    type: 'Jednokrotny wybór',
    question: 'Czym w świetle prawa i dowodów naukowych różni się suplement diety od leku bez recepty (OTC)?',
    options: [
      'Suplement ma takie same badania kliniczne skuteczności jak lek, tylko jest tańszy.',
      'Suplement to środek spożywczy zgłaszany do GIS – przed sprzedażą nie musi udowadniać skuteczności leczenia w badaniach klinicznych.',
      'Oba rejestruje i bada klinicznie URPL.'
    ],
    correctIndex: 1,
    explanation: 'Zasada naukowa: Lek (URPL/GIF) przechodzi rygorystyczną rejestrację skuteczności i stabilności dawki. Suplement diety podlega prawu żywnościowemu i nie ma prawa obiecywać leczenia chorób.',
    source: 'Rejestr Produktów Leczniczych (URPL)',
    sourceUrl: 'https://rejestry.ezdrowie.gov.pl/rpl/search/public'
  },
  {
    id: 10,
    category: 'prawo',
    type: 'Jednokrotny wybór',
    question: 'Co w praktyce oznacza napis „Przebadany dermatologicznie” na kremie bez podania szczegółów badania?',
    options: [
      'Gwarancję, że krem nie uczuli żadnego alergika.',
      'Zatwierdzenie leku przez Ministerstwo Zdrowia.',
      'Jedynie wykonanie testu z udziałem dermatologa – bez informacji o wielkości grupy i szczegółowych wynikach.'
    ],
    correctIndex: 2,
    explanation: 'Zasada naukowa: Każdy kosmetyk w UE musi przejść ocenę bezpieczeństwa przed wejściem do obrotu. Ogólne hasło „przebadany” nie zwalnia z czytania alergenów na końcu listy INCI.',
    source: 'Rozporządzenie (WE) nr 1223/2009 (EUR-Lex)',
    sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2009/1223/oj?locale=pl'
  },
  {
    id: 11,
    category: 'prawo',
    type: 'Jednokrotny wybór',
    question: 'Influencer poleca suplement „na stres” i podaje swój kod rabatowy -20%, ale nie oznacza relacji jako #reklama. Jak ocenia to UOKiK?',
    options: [
      'To dozwolone, jeśli twórca sam bierze te kapsułki.',
      'To niedozwolona kryptoreklama – kod z prowizją wymaga jednoznacznego oznaczenia współpracy komercyjnej.',
      'Prawo reklamowe nie działa w mediach społecznościowych.'
    ],
    correctIndex: 1,
    explanation: 'Zasada prawna: Każda korzyść materialna (wynagrodzenie, prowizja z kodu, prezent PR) musi być oznaczona czytelnie i po polsku (np. #reklama), aby odbiorca wiedział, że ogląda przekaz handlowy.',
    source: 'Rekomendacje Prezesa UOKiK dot. influencerów',
    sourceUrl: 'https://rekomendacje.uokik.gov.pl/'
  },
  {
    id: 12,
    category: 'prawo',
    type: 'Jednokrotny wybór',
    question: 'Po czym poznasz autentyczny certyfikat żywności ekologicznej UE, którego nie podrobi zwykła grafika?',
    options: [
      'Po obecności Euroliścia (12 gwiazdek) wraz z kodem jednostki certyfikującej (np. PL-EKO-01), możliwym do sprawdzenia w rejestrze.',
      'Po złotym medalu „100% Eko Gwarancja” na zielonym tle.',
      'Po samym słowie „Naturalny” na froncie.'
    ],
    correctIndex: 0,
    explanation: 'Zasada jakości: Nawet aparat w telefonie może pomylić podobne obrazki, dlatego prawdziwy certyfikat weryfikuje się po kodzie akredytowanej jednostki (np. PL-EKO-01 w wykazie IJHARS). Własne eko-znaczki ogranicza Dyrektywa UE 2024/825.',
    source: 'Dyrektywa (UE) 2024/825 i wykaz IJHARS',
    sourceUrl: 'https://www.gov.pl/web/ijhars/jednostki-certyfikujace'
  }
];

/* =========================================================================
   4. MINI-TEST KONTROLNY „PRZED I PO” (SMART – 3 PYTANIA) + ETAP ROZWOJU 2027
   ========================================================================= */
const PREPOST_QUESTIONS = [
  {
    id: 'pp-1',
    pillar: '🧪 Chemia',
    question: '1. Co kryje się pod symbolem E300 w składzie musu owocowego?',
    options: [
      'Syntetyczny konserwant przedłużający trwałość o rok',
      'Kwas L-askorbinowy, czyli zwykła witamina C chroniąca owoce przed utlenianiem',
      'Sztuczny barwnik wymagający ostrzeżenia'
    ],
    correctIndex: 1,
    takeaway: 'E300 to kwas L-askorbinowy (witamina C) – przebadany przez EFSA przeciwutleniacz.'
  },
  {
    id: 'pp-2',
    pillar: '⚖️ Prawo i badania',
    question: '2. Który produkt musiał przed wejściem na rynek udowodnić skuteczność działania i stabilność dawki w URPL?',
    options: [
      'Zarówno suplement diety, jak i lek bez recepty (OTC)',
      'Suplement diety wpisany do wykazu GIS',
      'Wyłącznie produkt leczniczy (lek), np. z organicznym mleczanem magnezu'
    ],
    correctIndex: 2,
    takeaway: 'Tylko produkt leczniczy przechodzi rejestrację skuteczności i jakości w URPL; suplement to prawnie żywność (GIS).'
  },
  {
    id: 'pp-3',
    pillar: '🏅 Certyfikaty i INCI',
    question: '3. Co mówi prawo o własnym znaczku „Eko Gwarancja” na kremie i procentach składników w liście INCI?',
    options: [
      'Własny znaczek to tylko grafika bez audytu (sprawdzaj numer w rejestrze), a INCI podaje kolejność (>1%), lecz nie dokładne stężenia %',
      'Każdy zielony znaczek potwierdza audyt UE, a INCI zawsze podaje dokładne procenty wszystkich składników',
      'Napis „100% bez chemii” gwarantuje brak alergenów zapachowych'
    ],
    correctIndex: 0,
    takeaway: 'Prawdziwy certyfikat weryfikujemy po kodzie w rejestrze (np. PL-EKO-01 / COSMOS), a lista INCI nie ujawnia dokładnych stężeń procentowych.'
  }
];

const ROADMAP_SUBSTANCES = {
  paracetamol: {
    molecule: 'Paracetamol (N-acetylo-p-aminofenol, CAS: 103-90-2) · Dawka: 500 mg',
    mechanism: 'Hamuje syntezę prostaglandyn w ośrodkowym układzie nerwowym – działa przeciwbólowo i przeciwgorączkowo dokładnie tak samo niezależnie od koloru pudełka.',
    brandExample: 'Markowy lek z reklamy TV (500 mg, 12 tabl.): ~16–22 zł',
    genericExample: 'Lek generyczny pod nazwą substancji czynnej (500 mg, 12–20 tabl.): ~5–8 zł',
    lesson: 'Oba produkty są zarejestrowanymi lekami OTC w URPL (standard GMP). Różnica ponad 60% ceny wynika wyłącznie z budżetu reklamowego marki, a nie z budowy cząsteczki.'
  },
  niacynamid: {
    molecule: 'Niacynamid (Amid kwasu nikotynowego / Witamina B3, INCI: Niacinamide) · Stężenie: 5%',
    mechanism: 'Reguluje wydzielanie sebum, wspiera syntezę ceramidów w barierze naskórkowej i łagodzi zaczerwienienia (potwierdzone klinicznie już w stężeniach 2–5%).',
    brandExample: 'Designerskie „Eko-Serum Premium” z zapachami (30 ml): ~89–129 zł',
    genericExample: 'Proste serum/krem dermokosmetyczny z 5% Niacynamidem bez zapachu (30–50 ml): ~22–32 zł',
    lesson: 'W kosmetykach warto szukać dobrowolnie zadeklarowanego stężenia (np. 5% Niacinamide) i braku alergenów zapachowych (Limonene/Linalool) zamiast dopłacać za „botaniczny” marketing.'
  },
  'mleczan-mg': {
    molecule: 'Magnezu mleczan dwuwodny (48 mg jonów Mg²⁺) + Pirydoksyny chlorowodorek (5 mg wit. B6)',
    mechanism: 'Rozpuszczalna sól organiczna dostarcza wolnych jonów Mg²⁺, a witamina B6 zwiększa ich wychwyt przez komórki układu nerwowego i mięśni.',
    brandExample: 'Intensywnie reklamowany suplement z tlenkiem magnezu (MgO): ~35–49 zł (niska biodostępność)',
    genericExample: 'Niebrandowany / generyczny Produkt Leczniczy OTC z mleczanem lub cytrynianem + B6: ~15–22 zł',
    lesson: 'Porównywarka 2027 przeliczy cenę za 100 mg realnie przyswajalnych jonów Mg²⁺ w statusie leku, odrzucając pozorne oszczędności na słabo rozpuszczalnym tlenku.'
  }
};

/* =========================================================================
   5. AUTORSKIE MAKIETY OPAKOWAŃ SVG
   ========================================================================= */
function getProductSVG(productId) {
  switch (productId) {
    case 'magnelek-b6':
      return `
        <svg viewBox="0 0 320 400" class="w-full h-full drop-shadow-xl" aria-label="Opakowanie MagneLek B6">
          <rect x="46" y="42" width="228" height="316" rx="16" fill="#ffffff" stroke="#94a3b8" stroke-width="3"/>
          <rect x="46" y="42" width="228" height="58" rx="14" fill="#be123c"/>
          <rect x="46" y="80" width="228" height="20" fill="#be123c"/>
          <text x="68" y="76" font-size="11" font-weight="900" fill="#ffffff" letter-spacing="1.2">PRODUKT LECZNICZY (OTC)</text>
          <rect x="216" y="56" width="42" height="24" rx="6" fill="#ffffff"/>
          <text x="237" y="72" text-anchor="middle" font-size="9" font-weight="900" fill="#be123c">GMP</text>
          <text x="160" y="138" text-anchor="middle" font-size="25" font-weight="900" fill="#0f172a">MagneLek B6</text>
          <text x="160" y="160" text-anchor="middle" font-size="13" font-weight="800" fill="#be123c">48 mg jonów Mg²⁺ + 5 mg wit. B6</text>
          <rect x="66" y="178" width="188" height="56" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
          <text x="160" y="198" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1e293b">Substancja czynna:</text>
          <text x="160" y="213" text-anchor="middle" font-size="9" fill="#334155">Magnezu mleczan dwuwodny</text>
          <text x="160" y="226" text-anchor="middle" font-size="8.5" fill="#475569">(sól organiczna · 50 tabletek powlekanych)</text>
          <rect x="66" y="248" width="188" height="44" rx="10" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1.5"/>
          <text x="160" y="266" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0369a1">🌡️ Przechowywać w temp. poniżej 25°C</text>
          <text x="160" y="280" text-anchor="middle" font-size="8" fill="#075985">Przed użyciem zapoznaj się z ulotką</text>
          <text x="160" y="320" text-anchor="middle" font-size="8.5" font-weight="700" fill="#334155">Pozwolenie URPL nr: 12345 (Nadzór GIF)</text>
          <text x="160" y="340" text-anchor="middle" font-size="7.5" fill="#64748b">Lek wydawany bez przepisu lekarza – OTC</text>
        </svg>
      `;

    case 'krem-purebio':
      return `
        <svg viewBox="0 0 320 400" class="w-full h-full drop-shadow-xl" aria-label="Opakowanie Kremu PureBio">
          <rect x="65" y="45" width="190" height="44" rx="12" fill="#b48a60" stroke="#8c6742" stroke-width="2"/>
          <line x1="75" y1="60" x2="245" y2="60" stroke="#9e764e" stroke-width="2" opacity="0.6"/>
          <line x1="75" y1="73" x2="245" y2="73" stroke="#9e764e" stroke-width="2" opacity="0.5"/>
          <rect x="48" y="89" width="224" height="255" rx="28" fill="#f4efe6" stroke="#d6cbb8" stroke-width="3"/>
          <rect x="60" y="108" width="200" height="218" rx="16" fill="#e8f2e6" stroke="#a7c9a0" stroke-width="1.5"/>
          <path d="M88 180 C70 135, 110 118, 128 150 C110 165, 102 175, 88 180 Z" fill="#4caf50" opacity="0.85"/>
          <path d="M88 180 C105 140, 120 132, 124 148" fill="none" stroke="#1b5e20" stroke-width="1.8"/>
          <circle cx="228" cy="144" r="28" fill="#fbbf24" stroke="#b45309" stroke-width="2.5" stroke-dasharray="5 3"/>
          <circle cx="228" cy="144" r="21" fill="#fef3c7"/>
          <text x="228" y="139" text-anchor="middle" font-size="8" font-weight="800" fill="#92400e">EKO</text>
          <text x="228" y="148" text-anchor="middle" font-size="6.5" font-weight="800" fill="#92400e">GWARANCJA</text>
          <text x="228" y="157" text-anchor="middle" font-size="7.5" font-weight="900" fill="#b45309">2026</text>
          <text x="160" y="176" text-anchor="middle" font-size="22" font-weight="900" fill="#14532d">PureBio</text>
          <rect x="74" y="188" width="172" height="36" rx="8" fill="#15803d"/>
          <text x="160" y="205" text-anchor="middle" font-size="12.5" font-weight="900" fill="#ffffff">100% BEZ CHEMII</text>
          <text x="160" y="218" text-anchor="middle" font-size="8.5" font-weight="700" fill="#dcfce7">• BEZ PARABENÓW • NATURALNY •</text>
          <text x="160" y="248" text-anchor="middle" font-size="10" font-weight="600" fill="#3f6212">Krem nawilżający z aloesem</text>
          <line x1="80" y1="262" x2="240" y2="262" stroke="#bbf7d0" stroke-width="1.5"/>
          <text x="160" y="280" text-anchor="middle" font-size="7" font-weight="700" fill="#475569">SKŁADNIKI (INCI – bez podanych %):</text>
          <text x="160" y="292" text-anchor="middle" font-size="6.5" fill="#64748b">Aqua, Butyrospermum Parkii Butter,</text>
          <text x="160" y="302" text-anchor="middle" font-size="6.5" fill="#64748b">Phenoxyethanol, Parfum, Limonene, Linalool</text>
          <text x="160" y="317" text-anchor="middle" font-size="7.5" font-weight="700" fill="#64748b">50 ml</text>
        </svg>
      `;

    case 'suplement-neurocalm':
      return `
        <svg viewBox="0 0 320 400" class="w-full h-full drop-shadow-xl" aria-label="Opakowanie NeuroCalm Forte">
          <rect x="52" y="34" width="216" height="332" rx="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
          <path d="M52 52 Q52 34 70 34 L250 34 Q268 34 268 52 L268 88 L52 88 Z" fill="#0f172a"/>
          <rect x="218" y="47" width="26" height="26" rx="6" fill="#ef4444"/>
          <rect x="228" y="52" width="6" height="16" fill="#ffffff"/>
          <rect x="223" y="57" width="16" height="6" fill="#ffffff"/>
          <text x="72" y="67" font-size="11" font-weight="800" fill="#38bdf8" letter-spacing="1">PHARMA-STYLE</text>
          <text x="160" y="122" text-anchor="middle" font-size="23" font-weight="900" fill="#0f172a">NeuroCalm</text>
          <text x="160" y="142" text-anchor="middle" font-size="14" font-weight="800" fill="#dc2626" letter-spacing="2">FORTE MAX</text>
          <rect x="74" y="154" width="172" height="24" rx="12" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
          <text x="160" y="170" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1d4ed8">★ POLECANE PRZEZ EKSPERTÓW ★</text>
          <rect x="68" y="192" width="184" height="58" rx="12" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
          <text x="160" y="213" text-anchor="middle" font-size="10.5" font-weight="800" fill="#991b1b">SKUTECZNA ULGA W NERWICY</text>
          <text x="160" y="229" text-anchor="middle" font-size="10.5" font-weight="800" fill="#991b1b">I BEZSENNOŚCI!</text>
          <text x="160" y="242" text-anchor="middle" font-size="7.5" fill="#b91c1c">Ekstrakt z melisy + tlenek magnezu</text>
          <g transform="rotate(-7 224 282)">
            <rect x="172" y="262" width="84" height="44" rx="10" fill="#ec4899" stroke="#ffffff" stroke-width="2"/>
            <text x="214" y="280" text-anchor="middle" font-size="8" font-weight="800" fill="#ffffff">HIT TIKTOKA!</text>
            <text x="214" y="295" text-anchor="middle" font-size="11" font-weight="900" fill="#fef08a">KOD: -20%</text>
          </g>
          <rect x="74" y="274" width="38" height="16" rx="8" fill="#3b82f6"/>
          <rect x="93" y="274" width="19" height="16" rx="8" fill="#e2e8f0"/>
          <text x="74" y="308" font-size="9" font-weight="700" fill="#475569">60 kapsułek</text>
          <text x="255" y="354" text-anchor="end" font-size="7.5" font-weight="600" fill="#94a3b8">Suplement diety</text>
        </svg>
      `;

    case 'baton-fitzero':
      return `
        <svg viewBox="0 0 320 400" class="w-full h-full drop-shadow-xl" aria-label="Opakowanie Batona FitZero">
          <rect x="38" y="38" width="244" height="214" rx="18" fill="#0f766e" stroke="#115e59" stroke-width="3"/>
          <polygon points="38,160 282,110 282,165 38,215" fill="#14b8a6" opacity="0.35"/>
          <circle cx="84" cy="94" r="24" fill="#ccfbf1" opacity="0.25"/>
          <text x="84" y="102" text-anchor="middle" font-size="26">🏃‍♀️</text>
          <text x="184" y="88" text-anchor="middle" font-size="26" font-weight="900" fill="#ffffff" font-style="italic">FitZero*</text>
          <text x="184" y="107" text-anchor="middle" font-size="10" font-weight="700" fill="#99f6e4" letter-spacing="1.5">ENERGY &amp; SPORT BAR</text>
          <rect x="56" y="122" width="208" height="36" rx="10" fill="#facc15"/>
          <text x="160" y="145" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">0% DODANEGO CUKRU</text>
          <rect x="66" y="170" width="188" height="44" rx="12" fill="#042f2e" stroke="#2dd4bf" stroke-width="1.5"/>
          <text x="160" y="191" text-anchor="middle" font-size="15" font-weight="900" fill="#ffffff">TYLKO 140 kcal!*</text>
          <text x="160" y="205" text-anchor="middle" font-size="7.5" fill="#99f6e4">*w 1 porcji (30 g) · masa całego batona: 60 g</text>
          <rect x="46" y="264" width="228" height="104" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          <text x="62" y="284" font-size="9" font-weight="800" fill="#0f172a">TYŁ OPAKOWANIA (TABELA I SKŁAD):</text>
          <text x="62" y="302" font-size="8.5" fill="#334155"><tspan font-weight="700">Skład:</tspan> pasta daktylowa (45%), syrop z agawy,</text>
          <text x="62" y="314" font-size="8.5" fill="#334155">olej palmowy, płatki owsiane, kakao.</text>
          <line x1="62" y1="325" x2="258" y2="325" stroke="#e2e8f0" stroke-width="1.5"/>
          <text x="62" y="341" font-size="9" font-weight="700" fill="#475569">Wartość w 100 g: 467 kcal (białko 4 g)</text>
          <text x="62" y="356" font-size="9.5" font-weight="900" fill="#dc2626">w tym CUKRY PROSTE: 42 g / 100 g!</text>
        </svg>
      `;

    case 'woda-alkaline':
      return `
        <svg viewBox="0 0 320 400" class="w-full h-full drop-shadow-xl" aria-label="Butelka Alkaline Detox pH 9.5">
          <rect x="134" y="28" width="52" height="26" rx="6" fill="#0284c7"/>
          <path d="M138 54 L182 54 L208 112 L112 112 Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2.5"/>
          <rect x="92" y="110" width="136" height="252" rx="26" fill="#ecfeff" stroke="#38bdf8" stroke-width="3"/>
          <rect x="206" y="72" width="76" height="30" rx="10" fill="#0f172a"/>
          <text x="244" y="91" text-anchor="middle" font-size="12" font-weight="900" fill="#38bdf8">14,99 zł</text>
          <rect x="100" y="142" width="120" height="190" rx="14" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/>
          <text x="160" y="168" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1" letter-spacing="1">ALKALINE</text>
          <text x="160" y="184" text-anchor="middle" font-size="11" font-weight="700" fill="#0d9488" letter-spacing="2">DETOX</text>
          <circle cx="160" cy="218" r="24" fill="#0284c7"/>
          <text x="160" y="215" text-anchor="middle" font-size="9" font-weight="700" fill="#bae6fd">WYSOKIE</text>
          <text x="160" y="229" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">pH 9.5</text>
          <text x="160" y="261" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">• ODKWASZA ORGANIZM •</text>
          <text x="160" y="274" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">• USUWA TOKSYNY •</text>
          <rect x="108" y="286" width="104" height="34" rx="8" fill="#dcfce7" stroke="#4ade80" stroke-width="1.2"/>
          <text x="160" y="301" text-anchor="middle" font-size="7.5" font-weight="800" fill="#166534">100% PRZYJAZNA</text>
          <text x="160" y="312" text-anchor="middle" font-size="7.5" font-weight="800" fill="#166534">PLANECIE 🌍</text>
          <circle cx="234" cy="316" r="28" fill="#16a34a" stroke="#ffffff" stroke-width="2.5"/>
          <text x="234" y="311" text-anchor="middle" font-size="7" font-weight="900" fill="#ffffff">EKO-PLANET</text>
          <text x="234" y="322" text-anchor="middle" font-size="7" font-weight="800" fill="#bbf7d0">APPROVED</text>
        </svg>
      `;

    case 'mus-owocowy':
      return `
        <svg viewBox="0 0 320 400" class="w-full h-full drop-shadow-xl" aria-label="Mus Owocowy Jabłko-Porzeczka">
          <rect x="138" y="34" width="44" height="24" rx="6" fill="#dc2626"/>
          <rect x="148" y="58" width="24" height="12" fill="#e2e8f0"/>
          <path d="M90 70 L230 70 C248 70 258 84 258 104 L250 338 C248 354 236 364 218 364 L102 364 C84 364 72 354 70 338 L62 104 C62 84 72 70 90 70 Z" fill="#fefce8" stroke="#cbd5e1" stroke-width="3"/>
          <text x="160" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b" letter-spacing="1.5">MUS OWOCOWY 100 g</text>
          <text x="160" y="142" text-anchor="middle" font-size="22" font-weight="900" fill="#1e293b">Jabłko &amp;</text>
          <text x="160" y="166" text-anchor="middle" font-size="22" font-weight="900" fill="#6b21a8">Porzeczka</text>
          <text x="160" y="198" text-anchor="middle" font-size="24">🍎 🫐</text>
          <rect x="82" y="212" width="156" height="84" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
          <text x="160" y="229" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">SKŁADNIKI:</text>
          <text x="160" y="244" text-anchor="middle" font-size="8" fill="#334155">Przecier jabłkowy (75%),</text>
          <text x="160" y="256" text-anchor="middle" font-size="8" fill="#334155">przecier z czarnej porzeczki (24%),</text>
          <text x="160" y="270" text-anchor="middle" font-size="8" font-weight="700" fill="#0f172a">substancja żelująca: E440,</text>
          <text x="160" y="282" text-anchor="middle" font-size="8" font-weight="700" fill="#0f172a">regulator: E330, przeciwutleniacz: E300</text>
          <rect x="176" y="308" width="56" height="36" rx="4" fill="#65a30d"/>
          <path d="M188 332 C194 316, 212 314, 222 322 C214 334, 198 336, 188 332 Z" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="3 2.5"/>
          <text x="204" y="354" text-anchor="middle" font-size="7.5" font-weight="800" fill="#365314">PL-EKO-01</text>
          <text x="90" y="328" font-size="8" font-weight="600" fill="#64748b">Bez obietnic</text>
          <text x="90" y="340" font-size="8" font-weight="600" fill="#64748b">marketingowych</text>
        </svg>
      `;

    default:
      return '';
  }
}

/* =========================================================================
   6. STAN APLIKACJI (localStorage) I NAWIGACJA 4-MODUŁOWA
   ========================================================================= */
const STORAGE_KEY = 'etykieta_bez_sciemy_state_v3';

let appState = {
  activeTab: 'xray',
  currentProductIndex: 0,
  xrayCategoryFilter: 'all',
  activeLayerKey: 'chemia',
  inspected: {}, // productId -> { userVote: 'kupuje'|'sciema', visitedLayers: [] }
  bestQuizPct: null,
  bestQuizRank: null,
  scannerMode: 'drugs',
  activeDrugScanId: 'magnelek-b6',
  activeCertScanId: 'cert-eurolisc',
  activeRoadmapSubstance: 'paracetamol',
  prePost: {
    activePhase: 'pre',
    preAnswers: [null, null, null],
    postAnswers: [null, null, null],
    preScore: null,
    postScore: null,
    savedToLog: false
  },
  prePostHistory: [] // Tablica wyników testerów { pre, post, pctDiff, date }
};

let activeCameraStream = null;

let quizSession = {
  category: 'all',
  questions: [],
  currentIndex: 0,
  score: 0,
  answered: false,
  byCat: {}
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState = {
        ...appState,
        ...parsed,
        prePost: {
          ...appState.prePost,
          ...(parsed.prePost || {})
        }
      };
    }
  } catch (err) {
    console.warn('localStorage niedostępny – aplikacja działa w pamięci sesji:', err);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.warn('Nie udało się zapisać stanu w localStorage:', err);
  }
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const colors = type === 'error'
    ? 'bg-rose-900 text-white border-rose-700'
    : 'bg-slate-900 text-white border-emerald-500';

  toast.className = `pointer-events-auto px-4 py-3 rounded-2xl border-l-4 shadow-lg text-sm font-semibold flex items-center gap-2.5 animate-fade-in ${colors}`;
  toast.innerHTML = `<span>${type === 'error' ? '⚠️' : '✅'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function switchTab(tabId, scrollTargetId = null) {
  const validTabs = ['xray', 'scanner', 'quiz', 'cheatsheet', 'sources'];
  const nextTab = validTabs.includes(tabId) ? tabId : 'xray';

  if (appState.activeTab === 'scanner' && nextTab !== 'scanner') {
    stopCamera();
  }

  appState.activeTab = nextTab;
  document.querySelectorAll('.tab-view').forEach(section => section.classList.add('hidden'));

  const target = document.getElementById(`view-${nextTab}`);
  if (target) target.classList.remove('hidden');

  // Stylizacja 4 głównych modułów
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isActive = btn.dataset.tab === nextTab;
    btn.className = isActive
      ? 'nav-tab flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/90'
      : 'nav-tab flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap text-slate-600 hover:text-slate-900 hover:bg-white/60';

    const numCircle = btn.querySelector('span:first-child');
    if (numCircle) {
      numCircle.className = isActive
        ? 'w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold inline-flex items-center justify-center'
        : 'w-5 h-5 rounded-full bg-slate-300/70 text-slate-700 text-[11px] font-extrabold inline-flex items-center justify-center';
    }
  });

  // Stylizacja zakładki pomocniczej „Źródła i Zespół”
  document.querySelectorAll('.nav-tab-aux').forEach(btn => {
    const isActive = nextTab === 'sources';
    btn.className = isActive
      ? 'nav-tab-aux flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-emerald-900 bg-emerald-50 border border-emerald-200 transition-all whitespace-nowrap'
      : 'nav-tab-aux flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/70 transition-all whitespace-nowrap';
  });

  if (scrollTargetId) {
    const el = document.getElementById(scrollTargetId);
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateNavBadges() {
  const inspectedCount = Object.keys(appState.inspected).length;
  document.getElementById('nav-xray-badge').textContent = `${inspectedCount}/${PRODUCTS.length}`;
  document.getElementById('xray-progress-text').textContent = `${inspectedCount} z ${PRODUCTS.length}`;
  document.getElementById('xray-progress-bar').style.width = `${(inspectedCount / PRODUCTS.length) * 100}%`;

  const quizBadge = document.getElementById('nav-quiz-badge');
  if (appState.bestQuizPct !== null) {
    quizBadge.textContent = `${appState.bestQuizPct}%`;
    quizBadge.classList.remove('hidden');
    document.getElementById('quiz-best-score-display').textContent = `${appState.bestQuizPct}%`;
    document.getElementById('quiz-best-rank-display').textContent = appState.bestQuizRank || '';
  } else {
    quizBadge.classList.add('hidden');
    document.getElementById('quiz-best-score-display').textContent = '—';
    document.getElementById('quiz-best-rank-display').textContent = 'Jeszcze nie rozegrano';
  }

  // Aktualizacja skrótu i odznaki Testu Przed/Po
  const pp = appState.prePost;
  const jumpLabel = document.getElementById('btn-jump-pretest-label');
  const navPrePostBadge = document.getElementById('nav-prepost-badge');

  if (pp.preScore !== null && pp.postScore !== null) {
    const diffPct = Math.round(((pp.postScore - pp.preScore) / PREPOST_QUESTIONS.length) * 100);
    const sign = diffPct >= 0 ? `+${diffPct}%` : `${diffPct}%`;
    jumpLabel.textContent = `Wynik PRZED→PO: ${pp.preScore}/3 → ${pp.postScore}/3 (${sign})`;
    if (navPrePostBadge) {
      navPrePostBadge.textContent = sign;
      navPrePostBadge.classList.remove('hidden');
    }
  } else if (pp.preScore !== null) {
    jumpLabel.textContent = `Zapisano PRZED (${pp.preScore}/3) · Kliknij pomiar PO →`;
    if (navPrePostBadge) {
      navPrePostBadge.textContent = `${pp.preScore}/3`;
      navPrePostBadge.classList.remove('hidden');
    }
  } else {
    jumpLabel.textContent = 'Zmierz wiedzę PRZED i PO (3 pytania)';
    if (navPrePostBadge) navPrePostBadge.classList.add('hidden');
  }
}

/* =========================================================================
   7A. SILNIK MODUŁU 1: RENTGEN ETYKIETY + CHEMIA BEZ ŻARGONU
   ========================================================================= */
function renderProductSelector() {
  const strip = document.getElementById('product-selector-strip');
  strip.innerHTML = '';

  const catHint = document.getElementById('xray-cat-rule-hint');
  if (catHint) {
    catHint.textContent = CATEGORY_RULE_HINTS[appState.xrayCategoryFilter] || CATEGORY_RULE_HINTS.all;
  }

  PRODUCTS.forEach((prod, idx) => {
    if (appState.xrayCategoryFilter !== 'all' && prod.mainCategory !== appState.xrayCategoryFilter) {
      return;
    }

    const isCurrent = idx === appState.currentProductIndex;
    const isDone = Boolean(appState.inspected[prod.id]);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl border text-left transition-all ${
      isCurrent
        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
        : isDone
          ? 'bg-emerald-50/70 text-emerald-950 border-emerald-200 hover:bg-emerald-100/70'
          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
    }`;

    btn.innerHTML = `
      <div class="min-w-0">
        <div class="text-[10px] font-bold uppercase tracking-wider ${isCurrent ? 'text-emerald-100' : 'text-slate-400'}">
          ${prod.mainCategory.toUpperCase()}
        </div>
        <div class="text-xs sm:text-sm font-extrabold truncate">${prod.shortName}</div>
      </div>
      <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
        isDone
          ? (isCurrent ? 'bg-white text-emerald-700' : 'bg-emerald-600 text-white')
          : (isCurrent ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500')
      }">
        ${isDone ? '✓' : idx + 1}
      </span>
    `;

    btn.addEventListener('click', () => {
      appState.currentProductIndex = idx;
      appState.activeLayerKey = 'chemia';
      renderXrayView();
    });

    strip.appendChild(btn);
  });

  document.querySelectorAll('.xray-cat-pill').forEach(pill => {
    const active = pill.dataset.xrayCat === appState.xrayCategoryFilter;
    pill.classList.toggle('ring-2', active);
    pill.classList.toggle('ring-slate-900', active);
    pill.classList.toggle('font-extrabold', active);
  });
}

function triggerScanAnimation() {
  const container = document.getElementById('xray-scanline-container');
  container.innerHTML = '<div class="xray-scanline"></div>';
  setTimeout(() => {
    container.innerHTML = '';
  }, 1150);
}

function renderHotspots(product, isUnlocked) {
  const layer = document.getElementById('hotspots-layer');
  layer.innerHTML = '';

  if (!isUnlocked) {
    layer.classList.add('pointer-events-none');
    return;
  }

  layer.classList.remove('pointer-events-none');

  Object.entries(product.layers).forEach(([key, data]) => {
    const meta = LAYER_META[key];
    const isActive = appState.activeLayerKey === key;

    const pin = document.createElement('button');
    pin.type = 'button';
    pin.style.left = `${data.x}%`;
    pin.style.top = `${data.y}%`;
    pin.title = `${meta.label}: ${data.title}`;
    pin.className = `hotspot-pin pointer-events-auto w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-base sm:text-lg text-white border-2 shadow-lg cursor-pointer ${meta.pinBg} ${meta.pinBorder} ${isActive ? 'active-pin ring-4 ring-white' : ''}`;
    pin.innerHTML = meta.icon;

    pin.addEventListener('click', () => selectLayer(key));
    layer.appendChild(pin);
  });
}

function selectLayer(layerKey) {
  const product = PRODUCTS[appState.currentProductIndex];
  const record = appState.inspected[product.id];
  if (!record) return;

  appState.activeLayerKey = layerKey;
  if (!record.visitedLayers.includes(layerKey)) {
    record.visitedLayers.push(layerKey);
    saveState();
  }

  renderLayerInspector(product, record);
  renderHotspots(product, true);
}

function renderLayerInspector(product, record) {
  const tabsContainer = document.getElementById('layer-tabs');
  tabsContainer.innerHTML = '';

  Object.keys(LAYER_META).forEach(key => {
    const meta = LAYER_META[key];
    const isActive = appState.activeLayerKey === key;
    const isVisited = record.visitedLayers.includes(key);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all ${
      isActive ? meta.activeTab : meta.inactiveTab
    }`;
    btn.innerHTML = `
      <span>${meta.icon}</span>
      <span>${meta.label}</span>
      ${isVisited && !isActive ? '<span class="text-[10px] opacity-75">✓</span>' : ''}
    `;

    btn.addEventListener('click', () => selectLayer(key));
    tabsContainer.appendChild(btn);
  });

  const activeKey = appState.activeLayerKey;
  const meta = LAYER_META[activeKey];
  const data = product.layers[activeKey];

  const detailBox = document.getElementById('layer-detail-box');
  detailBox.className = `rounded-2xl p-5 border-2 transition-all ${meta.boxClass}`;

  const tag = document.getElementById('layer-tag');
  tag.className = `inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${meta.tagClass}`;
  tag.innerHTML = `${meta.icon} Warstwa: ${meta.label}`;

  document.getElementById('layer-expert-badge').textContent = `✓ ${meta.verifiedBy}`;
  document.getElementById('layer-title').textContent = data.title;
  document.getElementById('layer-text').textContent = data.text;
  document.getElementById('layer-source-summary').textContent = ` ${data.sourceSummary}`;

  const sourceLink = document.getElementById('layer-source-link');
  sourceLink.href = data.sourceUrl;
  document.getElementById('layer-source-label').textContent = data.sourceLabel;

  document.getElementById('layers-visited-counter').textContent = `Odkryto: ${record.visitedLayers.length}/4 warstw`;
}

function renderProductChemistryModules(product) {
  const toneClasses = {
    emerald: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    sky: 'bg-sky-100 text-sky-900 border-sky-200',
    indigo: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    amber: 'bg-amber-100 text-amber-900 border-amber-200',
    slate: 'bg-slate-200/80 text-slate-800 border-slate-300'
  };

  const glossaryContainer = document.getElementById('product-glossary-list');
  glossaryContainer.innerHTML = (product.glossary || []).map(item => {
    const badgeCls = toneClasses[item.statusTone] || toneClasses.slate;
    return `
      <div class="p-3 rounded-xl bg-white border border-slate-200/90">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
          <span class="text-xs sm:text-sm font-extrabold text-slate-900">${item.term}</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeCls}">${item.status}</span>
        </div>
        <p class="text-xs text-slate-700 leading-relaxed">${item.plainMeaning}</p>
      </div>
    `;
  }).join('');

  document.getElementById('product-interactions-title').textContent = product.interactions.title;
  document.getElementById('product-interactions-text').textContent = product.interactions.text;

  document.getElementById('product-equivalent-title').textContent = product.cheaperEquivalent.title;
  document.getElementById('product-equivalent-text').textContent = product.cheaperEquivalent.text;

  const cosmeticLimitsBox = document.getElementById('product-cosmetic-limits-box');
  cosmeticLimitsBox.classList.toggle('hidden', product.mainCategory !== 'kosmetyki');
}

function handleVote(vote) {
  const product = PRODUCTS[appState.currentProductIndex];
  appState.inspected[product.id] = {
    userVote: vote,
    visitedLayers: ['chemia']
  };
  appState.activeLayerKey = 'chemia';
  saveState();
  triggerScanAnimation();
  renderXrayView();
}

function renderXrayView() {
  const product = PRODUCTS[appState.currentProductIndex];
  const record = appState.inspected[product.id];
  const isUnlocked = Boolean(record);

  renderProductSelector();
  updateNavBadges();

  document.getElementById('product-category-badge').textContent = product.category;
  document.getElementById('product-title').textContent = product.name;
  document.getElementById('product-scientific-principle').textContent = product.scientificPrinciple;
  document.getElementById('product-svg-wrapper').innerHTML = getProductSVG(product.id);

  const statusPill = document.getElementById('xray-status-pill');
  const stageHint = document.getElementById('stage-hint-text');

  if (isUnlocked) {
    statusPill.textContent = '🔬 Rentgen aktywny';
    statusPill.className = 'text-[11px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0';
    stageHint.textContent = 'Klikaj pulsujące pinezki na etykiecie, aby przełączać warstwy analizy eksperckiej.';
  } else {
    statusPill.textContent = '⏳ Czeka na ocenę';
    statusPill.className = 'text-[11px] font-bold px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 shrink-0';
    stageHint.textContent = 'Przyjrzyj się oznaczeniom i drobnemu drukowi, a następnie wybierz hipotezę po prawej.';
  }

  renderHotspots(product, isUnlocked);

  const decisionPrompt = document.getElementById('decision-prompt');
  const decisionResult = document.getElementById('decision-result');
  const lockedState = document.getElementById('xray-locked-state');
  const activeState = document.getElementById('xray-active-state');

  document.getElementById('product-teaser').textContent = product.teaser;

  if (!isUnlocked) {
    decisionPrompt.classList.remove('hidden');
    decisionResult.classList.add('hidden');
    lockedState.classList.remove('hidden');
    activeState.classList.add('hidden');
  } else {
    decisionPrompt.classList.add('hidden');
    decisionResult.classList.remove('hidden');
    lockedState.classList.add('hidden');
    activeState.classList.remove('hidden');

    const isCorrect = record.userVote === product.verdict;
    const iconBox = document.getElementById('verdict-icon-box');
    const badge = document.getElementById('verdict-badge');

    if (isCorrect) {
      iconBox.className = 'w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-emerald-100 text-emerald-700';
      iconBox.textContent = '✅';
      badge.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wide mb-1 bg-emerald-100 text-emerald-800';
      badge.textContent = product.verdict === 'sciema' ? 'Trafna weryfikacja · Wykryto nieścisłości' : 'Trafna ocena · Oznaczenia spójne z nauką';
    } else {
      iconBox.className = 'w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 bg-amber-100 text-amber-800';
      iconBox.textContent = '💡';
      badge.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wide mb-1 bg-amber-100 text-amber-900';
      badge.textContent = product.verdict === 'sciema' ? 'Wniosek naukowy · Zwróć uwagę na tył etykiety' : 'Wniosek naukowy · To rzetelnie oznaczony produkt';
    }

    document.getElementById('verdict-headline').textContent =
      record.userVote === 'sciema' ? product.verdictHeadlineSciema : product.verdictHeadlineKupuje;
    document.getElementById('verdict-summary').textContent = product.verdictSummary;

    document.getElementById('verdict-pros-list').innerHTML = (product.pros || []).map(item => `<li>${item}</li>`).join('');
    document.getElementById('verdict-cons-list').innerHTML = (product.cons || []).map(item => `<li>${item}</li>`).join('');

    renderLayerInspector(product, record);
    renderProductChemistryModules(product);

    const prevBtn = document.getElementById('btn-prev-product');
    const nextBtn = document.getElementById('btn-next-product');
    const quizBtn = document.getElementById('btn-goto-quiz-from-xray');

    prevBtn.disabled = appState.currentProductIndex === 0;
    prevBtn.classList.toggle('opacity-40', appState.currentProductIndex === 0);
    prevBtn.classList.toggle('cursor-not-allowed', appState.currentProductIndex === 0);

    const isLast = appState.currentProductIndex === PRODUCTS.length - 1;
    nextBtn.classList.toggle('hidden', isLast);
    quizBtn.classList.toggle('hidden', !isLast);
  }
}

/* =========================================================================
   7B. SILNIK MODUŁU 2: SKANER LEKÓW I CERTYFIKATÓW (z weryfikacją w rejestrach)
   ========================================================================= */
async function startCamera() {
  const videoEl = document.getElementById('camera-video');
  const placeholder = document.getElementById('scanner-placeholder');
  const uploadedImg = document.getElementById('scanner-uploaded-img');
  const toggleBtn = document.getElementById('btn-toggle-camera');
  const statusTag = document.getElementById('scanner-status-tag');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Przeglądarka nie udostępnia kamery – użyj symulacji 1-klik lub wgraj zdjęcie.', 'error');
    return;
  }

  try {
    activeCameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false
    });
    videoEl.srcObject = activeCameraStream;
    videoEl.classList.remove('hidden');
    placeholder.classList.add('hidden');
    uploadedImg.classList.add('hidden');
    toggleBtn.textContent = '⏹ Wyłącz aparat';
    toggleBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors';
    statusTag.textContent = 'Kamera aktywna – pamiętaj o weryfikacji numeru w rejestrze';
    showToast('Kamera uruchomiona! Wybierz próbkę poniżej lub zweryfikuj kod w rejestrze.');
  } catch (err) {
    console.warn('Brak dostępu do kamery:', err);
    showToast('Brak dostępu do aparatu – aktywny tryb symulacji i wgrywania zdjęć.', 'error');
  }
}

function stopCamera() {
  if (activeCameraStream) {
    activeCameraStream.getTracks().forEach(track => track.stop());
    activeCameraStream = null;
  }
  const videoEl = document.getElementById('camera-video');
  const placeholder = document.getElementById('scanner-placeholder');
  const toggleBtn = document.getElementById('btn-toggle-camera');
  const statusTag = document.getElementById('scanner-status-tag');
  if (videoEl) {
    videoEl.srcObject = null;
    videoEl.classList.add('hidden');
  }
  if (placeholder && document.getElementById('scanner-uploaded-img').classList.contains('hidden')) {
    placeholder.classList.remove('hidden');
  }
  if (toggleBtn) {
    toggleBtn.textContent = '📷 Włącz aparat';
    toggleBtn.className = 'px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors';
  }
  if (statusTag) {
    statusTag.textContent = 'Gotowy do weryfikacji kodów i znaków';
  }
}

function renderScannerView() {
  document.querySelectorAll('.scanner-mode-btn').forEach(btn => {
    const active = btn.dataset.scannerMode === appState.scannerMode;
    btn.className = active
      ? 'scanner-mode-btn px-4 py-2 rounded-xl text-sm font-bold bg-white text-slate-900 shadow-sm'
      : 'scanner-mode-btn px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900';
  });

  const samplesGrid = document.getElementById('scanner-samples-grid');
  const samplesLabel = document.getElementById('scanner-samples-label');
  samplesGrid.innerHTML = '';

  if (appState.scannerMode === 'drugs') {
    samplesLabel.textContent = 'Wybierz lek OTC lub suplement do porównania:';
    SCANNER_DRUGS.forEach(drug => {
      const isSelected = drug.id === appState.activeDrugScanId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `p-3 rounded-2xl border text-left transition-all ${
        isSelected
          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
      }`;
      btn.innerHTML = `
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
            drug.statusType === 'lek' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
          }">${drug.statusType === 'lek' ? '💊 LEK OTC' : '🧴 SUPLEMENT'}</span>
          <span class="text-[10px] font-mono text-slate-400">${drug.barcode.slice(-5)}</span>
        </div>
        <div class="text-xs font-extrabold text-slate-900 leading-snug">${drug.name}</div>
      `;
      btn.addEventListener('click', () => {
        appState.activeDrugScanId = drug.id;
        document.getElementById('scanner-status-tag').textContent = `Odczytano EAN: ${drug.barcode}`;
        renderScannerView();
      });
      samplesGrid.appendChild(btn);
    });
    renderDrugScanResult();
  } else {
    samplesLabel.textContent = 'Wybierz znak / certyfikat do weryfikacji:';
    SCANNER_CERTS.forEach(cert => {
      const isSelected = cert.id === appState.activeCertScanId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
        isSelected
          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
      }`;
      btn.innerHTML = `
        <div class="shrink-0 scale-75 -m-3">${cert.svg}</div>
        <div class="min-w-0">
          <div class="text-xs font-extrabold text-slate-900 leading-snug">${cert.name}</div>
          <div class="text-[10px] font-semibold text-slate-500 mt-0.5 truncate">${cert.verdictLabel}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        appState.activeCertScanId = cert.id;
        document.getElementById('scanner-status-tag').textContent = `Analiza znaku: ${cert.name}`;
        renderScannerView();
      });
      samplesGrid.appendChild(btn);
    });
    renderCertScanResult();
  }
}

function renderDrugScanResult() {
  const drug = SCANNER_DRUGS.find(d => d.id === appState.activeDrugScanId) || SCANNER_DRUGS[0];
  const container = document.getElementById('scanner-result-container');
  const isDrug = drug.statusType === 'lek';

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <span class="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
            isDrug ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-amber-100 text-amber-900 border border-amber-200'
          }">
            ${isDrug ? '💊 Status prawny: Produkt leczniczy (URPL / GIF)' : '🧴 Status prawny: Suplement diety – Żywność (GIS)'}
          </span>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">${drug.name}</h2>
          <p class="text-xs text-slate-600 mt-1"><strong>Związek czynny / Skład:</strong> ${drug.activeSubstance}</p>
        </div>
        <span class="text-xs font-mono font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-xl border border-slate-200">EAN: ${drug.barcode}</span>
      </div>

      <div class="grid grid-cols-1 gap-3 my-4">
        <div class="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200">
          <div class="text-xs font-extrabold uppercase tracking-wider text-sky-900 mb-1">🌡️ Warunki przechowywania i stabilność</div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${drug.storageTemp}</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200">
          <div class="text-xs font-extrabold uppercase tracking-wider text-indigo-900 mb-1">⏱️ Dawkowanie (ChPL) vs porcja spożycia</div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${drug.dosage}</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200">
          <div class="text-xs font-extrabold uppercase tracking-wider text-rose-900 mb-1">⚠️ Przeciwwskazania i interakcje</div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${drug.contraindications}</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
          <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-1">🔄 Substancja czynna i zamienniki</div>
          <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${drug.genericNote}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div class="text-xs font-extrabold uppercase text-emerald-800 mb-1">✓ Plusy</div>
          <ul class="text-xs text-slate-700 space-y-1 list-disc list-inside leading-relaxed">
            ${drug.pros.map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div class="text-xs font-extrabold uppercase text-amber-900 mb-1">⚖️ Ograniczenia</div>
          <ul class="text-xs text-slate-700 space-y-1 list-disc list-inside leading-relaxed">
            ${drug.cons.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 text-xs">
        <span class="text-slate-500">Zweryfikuj pozwolenie i pobierz oficjalną ulotkę w rejestrze państwowym:</span>
        <a href="${drug.sourceUrl}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl font-bold bg-slate-900 text-white hover:bg-emerald-700 transition-colors">
          🔎 ${drug.sourceLabel} ↗
        </a>
      </div>
    </div>
  `;
}

function renderCertScanResult() {
  const cert = SCANNER_CERTS.find(c => c.id === appState.activeCertScanId) || SCANNER_CERTS[0];
  const container = document.getElementById('scanner-result-container');

  const badgeStyle = cert.badgeType === 'official'
    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
    : cert.badgeType === 'verified'
      ? 'bg-sky-100 text-sky-900 border-sky-300'
      : 'bg-amber-100 text-amber-900 border-amber-300';

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-200">
        <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
          ${cert.svg}
        </div>
        <div>
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border ${badgeStyle}">
            ${cert.verdictLabel}
          </span>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">${cert.name}</h2>
          <p class="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">${cert.meaning}</p>
        </div>
      </div>

      <!-- Jednoznaczne pola wymagane merytorycznie: Kto przyznaje i kontroluje? + Jak zweryfikować numer w rejestrze? -->
      <div class="grid grid-cols-1 gap-3 my-4">
        <div class="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200">
          <div class="text-xs font-extrabold uppercase tracking-wider text-indigo-950 mb-1">
            🏛️ Kto przyznaje i kontroluje?
          </div>
          <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">${cert.issuerAndControl}</p>
        </div>

        <div class="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-300">
          <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-950 mb-1">
            🔎 Jak zweryfikować numer w rejestrze? (ochrona przed podróbką logo)
          </div>
          <p class="text-xs sm:text-sm text-slate-800 leading-relaxed mb-3">${cert.registryHowTo}</p>
          <a href="${cert.registryUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors shadow-sm">
            <span>🔗</span>
            <span>${cert.registryBtnLabel}</span>
            <span>↗</span>
          </a>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div class="text-xs font-extrabold uppercase text-emerald-800 mb-1">✓ Co realnie gwarantuje</div>
          <ul class="text-xs text-slate-700 space-y-1 list-disc list-inside leading-relaxed">
            ${cert.pros.map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div class="text-xs font-extrabold uppercase text-amber-900 mb-1">⚖️ Czego NIE gwarantuje</div>
          <ul class="text-xs text-slate-700 space-y-1 list-disc list-inside leading-relaxed">
            ${cert.cons.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 text-xs">
        <span class="text-slate-500">✓ Zweryfikowano: Maria Pilarczyk – zarządzanie i jakość</span>
        <a href="${cert.sourceUrl}" target="_blank" rel="noopener noreferrer" class="font-bold text-indigo-700 hover:underline">
          📖 Dokument źródłowy: ${cert.sourceLabel} ↗
        </a>
      </div>
    </div>
  `;
}

/* =========================================================================
   7C. SILNIK MODUŁU 3: QUIZ „SPRAWDŹ SIĘ!” (styl Duolingo + źródła)
   ========================================================================= */
function startQuiz(category) {
  const pool = category === 'all'
    ? QUESTIONS.slice()
    : QUESTIONS.filter(q => q.category === category);

  quizSession = {
    category,
    questions: pool,
    currentIndex: 0,
    score: 0,
    answered: false,
    byCat: {
      chemia: { correct: 0, total: 0 },
      odzywianie: { correct: 0, total: 0 },
      prawo: { correct: 0, total: 0 }
    }
  };

  pool.forEach(q => {
    if (quizSession.byCat[q.category]) {
      quizSession.byCat[q.category].total += 1;
    }
  });

  document.getElementById('quiz-intro').classList.add('hidden');
  document.getElementById('quiz-summary').classList.add('hidden');
  document.getElementById('quiz-active').classList.remove('hidden');

  renderQuizQuestion();
}

function renderQuizQuestion() {
  const q = quizSession.questions[quizSession.currentIndex];
  const total = quizSession.questions.length;
  quizSession.answered = false;

  document.getElementById('quiz-cat-pill').textContent = CATEGORY_LABELS[q.category] || q.category;
  document.getElementById('quiz-type-pill').textContent = q.type;
  document.getElementById('quiz-counter').textContent = `Pytanie ${quizSession.currentIndex + 1} z ${total}`;
  document.getElementById('quiz-live-score').textContent = `Punkty: ${quizSession.score}`;
  document.getElementById('quiz-progress-bar').style.width = `${((quizSession.currentIndex + 1) / total) * 100}%`;
  document.getElementById('quiz-question-text').textContent = q.question;

  document.getElementById('quiz-feedback-box').classList.add('hidden');
  const nextBtn = document.getElementById('quiz-next-btn');
  nextBtn.classList.add('hidden');
  nextBtn.textContent = quizSession.currentIndex < total - 1 ? 'Następne pytanie →' : 'Zobacz podsumowanie →';

  const optionsContainer = document.getElementById('quiz-options-container');
  optionsContainer.innerHTML = '';

  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt-btn w-full text-left p-4 rounded-2xl border-2 border-slate-200 bg-slate-50/70 hover:bg-indigo-50/60 hover:border-indigo-400 text-sm sm:text-base font-semibold text-slate-800 transition-all flex items-start gap-3';
    btn.innerHTML = `
      <span class="w-7 h-7 rounded-xl bg-white border border-slate-300 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
        ${String.fromCharCode(65 + idx)}
      </span>
      <span class="leading-relaxed">${optText}</span>
    `;
    btn.addEventListener('click', () => handleQuizAnswer(idx));
    optionsContainer.appendChild(btn);
  });
}

function handleQuizAnswer(selectedIndex) {
  if (quizSession.answered) return;
  quizSession.answered = true;

  const q = quizSession.questions[quizSession.currentIndex];
  const isCorrect = selectedIndex === q.correctIndex;

  if (isCorrect) {
    quizSession.score += 1;
    if (quizSession.byCat[q.category]) {
      quizSession.byCat[q.category].correct += 1;
    }
  }

  document.getElementById('quiz-live-score').textContent = `Punkty: ${quizSession.score}`;

  const buttons = document.querySelectorAll('.quiz-opt-btn');
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.correctIndex) {
      btn.className = 'quiz-opt-btn w-full text-left p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50 text-sm sm:text-base font-bold text-emerald-950 flex items-start gap-3';
    } else if (idx === selectedIndex && !isCorrect) {
      btn.className = 'quiz-opt-btn w-full text-left p-4 rounded-2xl border-2 border-rose-400 bg-rose-50 text-sm sm:text-base font-semibold text-rose-950 flex items-start gap-3';
    } else {
      btn.className = 'quiz-opt-btn w-full text-left p-4 rounded-2xl border border-slate-200 bg-slate-50 opacity-55 text-sm sm:text-base text-slate-600 flex items-start gap-3';
    }
  });

  const fbBox = document.getElementById('quiz-feedback-box');
  fbBox.classList.remove('hidden');
  fbBox.className = isCorrect
    ? 'mt-6 rounded-2xl p-5 border-2 border-emerald-300 bg-emerald-50/80 animate-fade-in'
    : 'mt-6 rounded-2xl p-5 border-2 border-amber-300 bg-amber-50/80 animate-fade-in';

  document.getElementById('quiz-feedback-icon').textContent = isCorrect ? '🎯' : '💡';
  const fbTitle = document.getElementById('quiz-feedback-title');
  fbTitle.textContent = isCorrect ? 'Świetnie! Trafna odpowiedź' : 'Warto zapamiętać tę zasadę!';
  fbTitle.className = isCorrect ? 'text-base font-extrabold text-emerald-900' : 'text-base font-extrabold text-amber-950';

  document.getElementById('quiz-feedback-text').textContent = q.explanation;
  document.getElementById('quiz-feedback-source').textContent = q.source;
  document.getElementById('quiz-feedback-source-link').href = q.sourceUrl;

  document.getElementById('quiz-next-btn').classList.remove('hidden');
}

function showQuizSummary() {
  document.getElementById('quiz-active').classList.add('hidden');
  document.getElementById('quiz-summary').classList.remove('hidden');

  const total = quizSession.questions.length;
  const score = quizSession.score;
  const pct = Math.round((score / total) * 100);

  let rank = 'Początkujący Czytelnik Składów';
  let emoji = '🌱';
  let badgeClass = 'bg-amber-100 text-amber-900 border border-amber-300';
  let msg = 'Dobry początek! Zajrzyj do Ściągawki 30 s, aby utrwalić 3 kluczowe pytania weryfikujące chemię, prawo i certyfikaty.';

  if (pct >= 85) {
    rank = 'Ekspert Nauki za Etykietą';
    emoji = '🏆';
    badgeClass = 'bg-emerald-100 text-emerald-900 border border-emerald-300';
    msg = 'Rewelacyjny wynik! Bez trudu odróżniasz witaminę C (E300) od straszenia „chemią”, lek OTC od suplementu oraz akredytowany rejestr od marketingu.';
  } else if (pct >= 60) {
    rank = 'Świadomy Weryfikator';
    emoji = '🔬';
    badgeClass = 'bg-sky-100 text-sky-900 border border-sky-300';
    msg = 'Solidna wiedza naukowa! Większość chwytów marketingowych nie robi już na Tobie wrażenia.';
  }

  if (appState.bestQuizPct === null || pct >= appState.bestQuizPct) {
    appState.bestQuizPct = pct;
    appState.bestQuizRank = rank;
    saveState();
    updateNavBadges();
  }

  document.getElementById('summary-emoji').textContent = emoji;
  document.getElementById('summary-score-big').textContent = `${score} / ${total} (${pct}%)`;
  const rankBadge = document.getElementById('summary-rank-badge');
  rankBadge.className = `inline-flex items-center px-4 py-1.5 rounded-full text-sm font-extrabold mt-3 ${badgeClass}`;
  rankBadge.textContent = rank;
  document.getElementById('summary-message').textContent = msg;

  const breakdown = document.getElementById('summary-breakdown');
  breakdown.innerHTML = '';
  Object.entries(quizSession.byCat).forEach(([catKey, stats]) => {
    if (stats.total === 0) return;
    const card = document.createElement('div');
    card.className = 'p-4 rounded-2xl bg-slate-50 border border-slate-200';
    card.innerHTML = `
      <div class="text-xs font-bold text-slate-500">${CATEGORY_LABELS[catKey]}</div>
      <div class="text-xl font-black text-slate-900 mt-1">${stats.correct} / ${stats.total}</div>
    `;
    breakdown.appendChild(card);
  });
}

/* =========================================================================
   7D. GENERATOR ŚCIĄGAWKI PNG (Canvas) + KOPIOWANIE TEKSTU
   ========================================================================= */
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function downloadCheatSheetPNG() {
  try {
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createLinearGradient(0, 0, W, 280);
    grad.addColorStop(0, '#047857');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 275);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 25px Inter, sans-serif';
    ctx.fillText('ETYKIETA BEZ ŚCIEMY · POPULARYZACJA NAUKI (POPLAB)', 64, 76);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 50px Inter, sans-serif';
    ctx.fillText('NAUKA ZA ETYKIETĄ W 3 PYTANIACH', 64, 148);

    ctx.fillStyle = '#d1fae5';
    ctx.font = '600 25px Inter, sans-serif';
    ctx.fillText('E300 to witamina C, a suplement to nie lek – sprawdź w 30 sekund.', 64, 208);

    function drawStepCard(y, num, color, bgColor, title, lines) {
      ctx.fillStyle = bgColor;
      drawRoundedRect(ctx, 64, y, W - 128, 285, 28);
      ctx.fill();

      ctx.fillStyle = color;
      drawRoundedRect(ctx, 96, y + 32, 64, 64, 18);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 36px Inter, sans-serif';
      ctx.fillText(num, 117, y + 77);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 31px Inter, sans-serif';
      ctx.fillText(title, 184, y + 76);

      ctx.fillStyle = '#334155';
      ctx.font = '500 24px Inter, sans-serif';
      lines.forEach((line, i) => {
        ctx.fillText('•  ' + line, 96, y + 144 + i * 44);
      });
    }

    drawStepCard(315, '1', '#0284c7', '#e0f2fe', 'JAKA CZĄSTECZKA I DAWKA? (Chemia)', [
      'Pierwsze 3 składniki to baza (INCI nie podaje dokładnych %).',
      'Cukry i energię porównuj ZAWSZE na 100 g, nie „na porcję”.',
      'Działa związek i sól (np. mleczan Mg + B6 vs tlenek Mg).'
    ]);

    drawStepCard(630, '2', '#4f46e5', '#e0e7ff', 'LEK Z BADANIAMI CZY ŻYWNOŚĆ? (Prawo)', [
      'Lek (URPL) = badania skuteczności; suplement (GIS) = żywność.',
      '„Bez dodatku cukru” ≠ 0 g cukru; „0% chemii” nie istnieje.',
      'Kody E są przebadane przez EFSA (E300 = witamina C!).'
    ]);

    drawStepCard(945, '3', '#d97706', '#fef3c7', 'KTO TO KONTROLUJE W REJESTRZE? (Jakość)', [
      'Zignoruj zielone tło, listki i hasła „detox / eko”.',
      'Sprawdź kod jednostki w rejestrze (np. PL-EKO-01, COSMOS).',
      'Naturalne olejki (np. Limonene) też mogą wywołać alergię.'
    ]);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText('„E300 to witamina C, a suplement to nie lek – sprawdzaj naukę za etykietą.”', 64, 1295);

    canvas.toBlob(blob => {
      if (!blob) {
        showToast('Nie udało się wygenerować pliku PNG.', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sciagawka-etykieta-bez-sciemy.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Pobrano Ściągawkę PNG (1080×1350 px)!');
    }, 'image/png');
  } catch (err) {
    console.error(err);
    showToast('Błąd podczas generowania obrazu PNG.', 'error');
  }
}

function copyCheatSheetText() {
  const text = [
    'NAUKA ZA ETYKIETĄ W 3 PYTANIACH (Etykieta bez ściemy – PopLab)',
    'Hasło przewodnie: E300 to witamina C, a suplement to nie lek – sprawdzaj naukę za etykietą w 30 sekund.',
    '1. JAKA CZĄSTECZKA I DAWKA? Odwróć opakowanie. Cukry i kalorie porównuj ZAWSZE na 100 g. Działa konkretna cząsteczka i forma soli (np. mleczan magnezu + B6 vs słabo przyswajalny tlenek magnezu). W kosmetykach INCI nie podaje dokładnych stężeń %.',
    '2. LEK Z BADANIAMI CZY ŻYWNOŚĆ? Produkt leczniczy (URPL) ma udowodnioną skuteczność; suplement diety (GIS) to prawnie żywność. Symbole E to przebadane dodatki (E300 = witamina C, E440 = pektyny).',
    '3. KTO TO KONTROLUJE W REJESTRZE? Nie ufaj samemu obrazkowi logo – zweryfikuj kod jednostki w rejestrze (np. Euroliść + PL-EKO-01, EU Ecolabel, COSMOS).'
  ].join('\n\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast('Skopiowano treść Ściągawki do schowka!'))
      .catch(() => fallbackCopyText(text));
  } else {
    fallbackCopyText(text);
  }
}

function fallbackCopyText(text) {
  try {
    const tempArea = document.createElement('textarea');
    tempArea.value = text;
    tempArea.style.position = 'fixed';
    tempArea.style.left = '-9999px';
    document.body.appendChild(tempArea);
    tempArea.select();
    document.execCommand('copy');
    tempArea.remove();
    showToast('Skopiowano treść Ściągawki do schowka!');
  } catch (err) {
    showToast('Nie udało się skopiować tekstu.', 'error');
  }
}

/* =========================================================================
   7E. WBUDOWANY MINI-TEST „PRZED I PO” (SMART) ORAZ ETAP ROZWOJU 2027
   ========================================================================= */
function renderRoadmapSubstance() {
  const activeId = appState.activeRoadmapSubstance || 'paracetamol';
  const item = ROADMAP_SUBSTANCES[activeId] || ROADMAP_SUBSTANCES.paracetamol;

  document.querySelectorAll('.roadmap-sub-btn').forEach(btn => {
    const isActive = btn.dataset.substanceId === activeId;
    btn.className = isActive
      ? 'roadmap-sub-btn px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-400 text-slate-950 shadow-sm'
      : 'roadmap-sub-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 text-white hover:bg-white/20';
  });

  const card = document.getElementById('roadmap-substance-card');
  if (!card) return;

  card.innerHTML = `
    <div class="font-extrabold text-emerald-300 mb-1">${item.molecule}</div>
    <p class="text-xs text-slate-300 leading-relaxed mb-3">${item.mechanism}</p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-2.5 text-xs">
      <div class="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-100">
        <span class="block text-[10px] font-bold uppercase text-rose-300">Produkt mocno reklamowany</span>
        <strong>${item.brandExample}</strong>
      </div>
      <div class="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-50">
        <span class="block text-[10px] font-bold uppercase text-emerald-300">Zamiennik o tej samej cząsteczce</span>
        <strong>${item.genericExample}</strong>
      </div>
    </div>
    <p class="text-xs text-slate-200 leading-relaxed">💡 <strong>Wniosek chemiczny:</strong> ${item.lesson}</p>
  `;
}

function renderPrePostWidget() {
  const pp = appState.prePost;
  const phase = pp.activePhase || 'pre';
  const currentAnswers = phase === 'pre' ? pp.preAnswers : pp.postAnswers;
  const showSolutions = phase === 'post' && pp.postScore !== null;

  // Zakładki PRZED / PO
  document.querySelectorAll('.prepost-phase-btn').forEach(btn => {
    const isThis = btn.dataset.prepostPhase === phase;
    btn.className = isThis
      ? 'prepost-phase-btn py-2 px-3 rounded-xl text-xs font-extrabold bg-white text-slate-900 shadow-sm transition-all'
      : 'prepost-phase-btn py-2 px-3 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition-all';
  });

  document.getElementById('prepost-pre-pill').textContent = pp.preScore !== null ? `(${pp.preScore}/3)` : '';
  document.getElementById('prepost-post-pill').textContent = pp.postScore !== null ? `(${pp.postScore}/3)` : '';

  // Baner automatycznie wyliczonej różnicy Przed vs Po
  const deltaBanner = document.getElementById('prepost-delta-banner');
  const saveTesterBtn = document.getElementById('prepost-save-tester-btn');
  if (pp.preScore !== null && pp.postScore !== null) {
    deltaBanner.classList.remove('hidden');
    const diff = pp.postScore - pp.preScore;
    const pctDiff = Math.round((diff / PREPOST_QUESTIONS.length) * 100);
    const headlineEl = document.getElementById('prepost-delta-headline');
    const subEl = document.getElementById('prepost-delta-sub');

    if (diff > 0) {
      headlineEl.textContent = `Twój wynik wzrósł z ${pp.preScore}/3 na ${pp.postScore}/3 (+${pctDiff}%)`;
      subEl.textContent = 'Konkretny, mierzalny przyrost wiedzy naukowej po przejściu przez Rentgen Etykiety!';
    } else if (diff === 0 && pp.postScore === 3) {
      headlineEl.textContent = `Wynik maksymalny utrzymany: ${pp.preScore}/3 → ${pp.postScore}/3 (100%)`;
      subEl.textContent = 'Pełna znajomość zasad chemicznych, prawnych i certyfikacyjnych już od startu.';
    } else if (diff === 0) {
      headlineEl.textContent = `Wynik bez zmian: ${pp.preScore}/3 → ${pp.postScore}/3 (0%)`;
      subEl.textContent = 'Sprawdź klucze naukowe pod pytaniami, aby utrwalić brakujące zagadnienie.';
    } else {
      headlineEl.textContent = `Zmiana wyniku z ${pp.preScore}/3 na ${pp.postScore}/3 (${pctDiff}%)`;
      subEl.textContent = 'Sprawdź klucze odpowiedzi poniżej i powtórz wybrany przykład w Rentgenie.';
    }

    saveTesterBtn.classList.toggle('hidden', Boolean(pp.savedToLog));
  } else {
    deltaBanner.classList.add('hidden');
  }

  // Renderowanie 3 pytań kontrolnych
  const qContainer = document.getElementById('prepost-questions-container');
  qContainer.innerHTML = '';

  PREPOST_QUESTIONS.forEach((q, qIdx) => {
    const selectedOpt = currentAnswers[qIdx];
    const block = document.createElement('div');
    block.className = 'p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90';

    const optionsHtml = q.options.map((opt, optIdx) => {
      const isSelected = selectedOpt === optIdx;
      let cls = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300';
      if (showSolutions) {
        if (optIdx === q.correctIndex) {
          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
        } else if (isSelected && optIdx !== q.correctIndex) {
          cls = 'border-rose-400 bg-rose-50 text-rose-900';
        } else {
          cls = 'border-slate-200 bg-white/60 text-slate-400';
        }
      } else if (isSelected) {
        cls = 'border-indigo-600 bg-indigo-50 text-indigo-950 font-bold ring-1 ring-indigo-300';
      }

      return `
        <button type="button" data-pp-q="${qIdx}" data-pp-opt="${optIdx}" class="w-full text-left px-3 py-2 rounded-xl border text-xs leading-snug transition-all ${cls}">
          ${opt}
        </button>
      `;
    }).join('');

    block.innerHTML = `
      <div class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 mb-1">${q.pillar}</div>
      <div class="text-xs font-extrabold text-slate-900 mb-2 leading-relaxed">${q.question}</div>
      <div class="space-y-1.5">${optionsHtml}</div>
      ${showSolutions ? `<div class="mt-2 pt-2 border-t border-slate-200 text-[11px] font-semibold text-emerald-800">✓ ${q.takeaway}</div>` : ''}
    `;

    block.querySelectorAll('[data-pp-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.ppQ);
        const oi = Number(btn.dataset.ppOpt);
        if (phase === 'pre') {
          appState.prePost.preAnswers[qi] = oi;
        } else {
          appState.prePost.postAnswers[qi] = oi;
        }
        saveState();
        renderPrePostWidget();
      });
    });

    qContainer.appendChild(block);
  });

  // Przycisk zatwierdzający daną fazę
  const submitBtn = document.getElementById('prepost-submit-btn');
  if (phase === 'pre') {
    submitBtn.textContent = pp.preScore !== null
      ? `Zaktualizuj wynik PRZED (obecnie: ${pp.preScore}/3) i przejdź do Rentgena →`
      : 'Zapisz wynik PRZED (bez podpowiedzi) i przejdź do Rentgena →';
  } else {
    submitBtn.textContent = pp.postScore !== null
      ? `Przelicz ponownie wynik PO (obecnie: ${pp.postScore}/3)`
      : 'Zatwierdź odpowiedzi PO i wylicz przyrost wiedzy (%)';
  }

  renderPrePostHistoryLog();
}

function submitPrePostPhase() {
  const pp = appState.prePost;
  const phase = pp.activePhase || 'pre';
  const answers = phase === 'pre' ? pp.preAnswers : pp.postAnswers;

  if (answers.some(a => a === null)) {
    showToast('Zaznacz odpowiedź we wszystkich 3 pytaniach kontrolnych!', 'error');
    return;
  }

  const score = PREPOST_QUESTIONS.reduce((acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0), 0);

  if (phase === 'pre') {
    pp.preScore = score;
    pp.activePhase = 'post';
    pp.savedToLog = false;
    saveState();
    updateNavBadges();
    renderPrePostWidget();
    showToast(`Zapisano wynik PRZED: ${score}/3! Teraz przejdź przez Rentgen Etykiety i wróć na pomiar PO.`);
    switchTab('xray');
  } else {
    pp.postScore = score;
    pp.savedToLog = false;
    if (pp.preScore === null) {
      showToast(`Twój wynik PO wynosi ${score}/3 (aby wyliczyć różnicę %, wykonaj wcześniej pomiar PRZED).`);
    } else {
      const pctDiff = Math.round(((pp.postScore - pp.preScore) / PREPOST_QUESTIONS.length) * 100);
      const sign = pctDiff >= 0 ? `+${pctDiff}%` : `${pctDiff}%`;
      showToast(`Pomiar zakończony: ${pp.preScore}/3 → ${pp.postScore}/3 (${sign})!`);
    }
    saveState();
    updateNavBadges();
    renderPrePostWidget();
  }
}

function renderPrePostHistoryLog() {
  const logBox = document.getElementById('prepost-log-box');
  const listEl = document.getElementById('prepost-log-list');
  const countEl = document.getElementById('prepost-log-count');
  const avgEl = document.getElementById('prepost-log-avg');

  const history = appState.prePostHistory || [];
  if (history.length === 0) {
    logBox.classList.add('hidden');
    return;
  }

  logBox.classList.remove('hidden');
  countEl.textContent = String(history.length);

  const avgPre = (history.reduce((s, x) => s + x.pre, 0) / history.length).toFixed(1).replace('.', ',');
  const avgPost = (history.reduce((s, x) => s + x.post, 0) / history.length).toFixed(1).replace('.', ',');
  const avgPct = Math.round(history.reduce((s, x) => s + x.pctDiff, 0) / history.length);
  avgEl.textContent = `Śr. ${avgPre}/3 → ${avgPost}/3 (${avgPct >= 0 ? '+' : ''}${avgPct}%)`;

  listEl.innerHTML = '';
  history.slice().reverse().forEach((entry, idx) => {
    const num = history.length - idx;
    const li = document.createElement('li');
    li.className = 'flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200';
    const sign = entry.pctDiff >= 0 ? `+${entry.pctDiff}%` : `${entry.pctDiff}%`;
    li.innerHTML = `
      <span class="font-semibold text-slate-700">Tester #${num}</span>
      <span class="font-extrabold text-emerald-700">${entry.pre}/3 → ${entry.post}/3 (${sign})</span>
    `;
    listEl.appendChild(li);
  });
}

/* =========================================================================
   8. INICJALIZACJA APLIKACJI I ZDARZENIA (DOMContentLoaded)
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  loadState();

  // Nawigacja główna (4 moduły naukowe + zakładka pomocnicza)
  document.querySelectorAll('.nav-tab, .nav-tab-aux').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('brand-home-btn').addEventListener('click', () => switchTab('xray'));
  document.querySelectorAll('[data-goto-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.gotoTab));
  });

  // Szybkie przejścia do Testu PRZED/PO
  document.getElementById('btn-jump-pretest').addEventListener('click', () => {
    appState.prePost.activePhase = appState.prePost.preScore === null ? 'pre' : 'post';
    renderPrePostWidget();
    switchTab('sources', 'smart-prepost-card');
  });
  document.getElementById('btn-goto-posttest').addEventListener('click', () => {
    appState.prePost.activePhase = appState.prePost.preScore === null ? 'pre' : 'post';
    renderPrePostWidget();
    switchTab('sources', 'smart-prepost-card');
  });

  // Filtry kategorii w Rentgenie
  document.querySelectorAll('.xray-cat-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      appState.xrayCategoryFilter = pill.dataset.xrayCat;
      if (appState.xrayCategoryFilter !== 'all') {
        const matchIdx = PRODUCTS.findIndex(p => p.mainCategory === appState.xrayCategoryFilter);
        if (matchIdx >= 0) appState.currentProductIndex = matchIdx;
      }
      renderXrayView();
    });
  });

  // Zdarzenia Rentgena
  document.getElementById('btn-vote-kupuje').addEventListener('click', () => handleVote('kupuje'));
  document.getElementById('btn-vote-sciema').addEventListener('click', () => handleVote('sciema'));
  document.getElementById('btn-prev-product').addEventListener('click', () => {
    if (appState.currentProductIndex > 0) {
      appState.currentProductIndex -= 1;
      appState.activeLayerKey = 'chemia';
      renderXrayView();
    }
  });
  document.getElementById('btn-next-product').addEventListener('click', () => {
    if (appState.currentProductIndex < PRODUCTS.length - 1) {
      appState.currentProductIndex += 1;
      appState.activeLayerKey = 'chemia';
      renderXrayView();
    }
  });
  document.getElementById('btn-goto-quiz-from-xray').addEventListener('click', () => switchTab('quiz'));

  // Zdarzenia Skanera
  document.querySelectorAll('.scanner-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.scannerMode = btn.dataset.scannerMode;
      renderScannerView();
    });
  });
  document.getElementById('btn-toggle-camera').addEventListener('click', () => {
    if (activeCameraStream) stopCamera();
    else startCamera();
  });
  document.getElementById('scanner-file-input').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopCamera();
    const imgEl = document.getElementById('scanner-uploaded-img');
    const placeholder = document.getElementById('scanner-placeholder');
    const reader = new FileReader();
    reader.onload = () => {
      imgEl.src = reader.result;
      imgEl.classList.remove('hidden');
      placeholder.classList.add('hidden');
      document.getElementById('scanner-status-tag').textContent = `Załadowano obraz: ${file.name} – sprawdź numer w rejestrze!`;
      showToast('Zdjęcie wgrane! Pamiętaj o weryfikacji kodu jednostki w oficjalnym rejestrze.');
    };
    reader.readAsDataURL(file);
  });

  // Zdarzenia Quizu
  document.querySelectorAll('.quiz-start-card').forEach(card => {
    card.addEventListener('click', () => startQuiz(card.dataset.quizCat));
  });
  document.getElementById('quiz-next-btn').addEventListener('click', () => {
    if (quizSession.currentIndex < quizSession.questions.length - 1) {
      quizSession.currentIndex += 1;
      renderQuizQuestion();
    } else {
      showQuizSummary();
    }
  });
  document.getElementById('quiz-abort-btn').addEventListener('click', () => {
    document.getElementById('quiz-active').classList.add('hidden');
    document.getElementById('quiz-intro').classList.remove('hidden');
  });
  document.getElementById('quiz-retry-btn').addEventListener('click', () => startQuiz(quizSession.category));
  document.getElementById('quiz-back-cats-btn').addEventListener('click', () => {
    document.getElementById('quiz-summary').classList.add('hidden');
    document.getElementById('quiz-intro').classList.remove('hidden');
  });

  // Zdarzenia Ściągawki
  document.getElementById('btn-download-png').addEventListener('click', downloadCheatSheetPNG);
  document.getElementById('btn-copy-cheatsheet').addEventListener('click', copyCheatSheetText);
  document.getElementById('btn-print-cheatsheet').addEventListener('click', () => window.print());

  // Zdarzenia Kierunku rozwoju 2027 (porównywarka substancji czynnych)
  document.querySelectorAll('.roadmap-sub-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.activeRoadmapSubstance = btn.dataset.substanceId;
      saveState();
      renderRoadmapSubstance();
    });
  });

  // Zdarzenia Mini-testu PRZED i PO (Miernik SMART)
  document.querySelectorAll('.prepost-phase-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.prePost.activePhase = btn.dataset.prepostPhase;
      saveState();
      renderPrePostWidget();
    });
  });
  document.getElementById('prepost-submit-btn').addEventListener('click', submitPrePostPhase);
  document.getElementById('prepost-reset-current-btn').addEventListener('click', () => {
    appState.prePost = {
      activePhase: 'pre',
      preAnswers: [null, null, null],
      postAnswers: [null, null, null],
      preScore: null,
      postScore: null,
      savedToLog: false
    };
    saveState();
    updateNavBadges();
    renderPrePostWidget();
    showToast('Przygotowano czysty formularz Przed/Po dla kolejnego testera.');
  });
  document.getElementById('prepost-save-tester-btn').addEventListener('click', () => {
    const pp = appState.prePost;
    if (pp.preScore === null || pp.postScore === null || pp.savedToLog) return;
    const pctDiff = Math.round(((pp.postScore - pp.preScore) / PREPOST_QUESTIONS.length) * 100);
    appState.prePostHistory.push({
      pre: pp.preScore,
      post: pp.postScore,
      pctDiff,
      date: new Date().toISOString()
    });
    pp.savedToLog = true;
    saveState();
    renderPrePostWidget();
    showToast('Zapisano wynik testera w dzienniku badań SMART!');
  });

  // Modal resetu postępu
  const resetModal = document.getElementById('reset-modal');
  const openResetModal = () => {
    resetModal.classList.remove('hidden');
    resetModal.classList.add('flex');
  };
  const closeResetModal = () => {
    resetModal.classList.add('hidden');
    resetModal.classList.remove('flex');
  };

  document.getElementById('open-reset-modal-btn').addEventListener('click', openResetModal);
  const mobileResetBtn = document.getElementById('open-reset-modal-btn-mobile');
  if (mobileResetBtn) mobileResetBtn.addEventListener('click', openResetModal);
  document.getElementById('cancel-reset-btn').addEventListener('click', closeResetModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !resetModal.classList.contains('hidden')) {
      closeResetModal();
    }
  });
  document.getElementById('confirm-reset-btn').addEventListener('click', () => {
    appState.inspected = {};
    appState.bestQuizPct = null;
    appState.bestQuizRank = null;
    appState.currentProductIndex = 0;
    appState.xrayCategoryFilter = 'all';
    appState.activeLayerKey = 'chemia';
    appState.prePost = {
      activePhase: 'pre',
      preAnswers: [null, null, null],
      postAnswers: [null, null, null],
      preScore: null,
      postScore: null,
      savedToLog: false
    };
    saveState();
    closeResetModal();
    renderXrayView();
    renderPrePostWidget();
    showToast('Postęp w Rentgenie, Quizie i teście Przed/Po został zresetowany.');
  });

  // Pierwsze renderowanie widoków (ekran startowy: Moduł 1 – Rentgen Etykiety)
  renderXrayView();
  renderScannerView();
  renderRoadmapSubstance();
  renderPrePostWidget();
  switchTab('xray');
});
