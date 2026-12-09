/* ==========================================================
   DANE ŹRÓDŁOWE — wszystko pochodzi z oficjalnych publikacji.
   Ostatnia weryfikacja: 10 grudnia 2026 r.
   ========================================================== */

const DATA = {};

DATA.meta = {
  verified: "10 grudnia 2026",
  gus: "https://stat.gov.pl/obszary-tematyczne/rynek-pracy/bezrobocie-rejestrowane/stopa-bezrobocia-rejestrowanego-w-latach-1990-2026,4,1.html",
  ssgk: "https://ssgk.stat.gov.pl/Rynek_pracy.html",
  mrpips: "https://www.gov.pl/web/rodzina/minimalne-wynagrodzenie-za-prace",
  barometr: "https://barometrzawodow.pl/",
  pip: "https://www.pip.gov.pl/dla-pracownikow/niezbednik-pracownika/formy-zatrudnienia-oraz-podstawowe-prawa-i-obowiazki",
  praca: "https://psz.praca.gov.pl/",
  demografia: "https://stat.gov.pl/obszary-tematyczne/ludnosc/ludnosc/sytuacja-demograficzna-polski-do-2025-r-,40,6.html"
};

/* Stopa bezrobocia rejestrowanego, miesięcznie, w % — GUS */
DATA.unemployment = {
  "2019": [6.1,6.1,5.9,5.6,5.4,5.3,5.2,5.2,5.1,5.0,5.1,5.2],
  "2020": [5.5,5.5,5.4,5.8,6.0,6.1,6.1,6.1,6.1,6.1,6.1,6.3],
  "2021": [6.5,6.6,6.4,6.3,6.1,6.0,5.9,5.8,5.6,5.5,5.4,5.4],
  "2022": [5.9,5.9,5.8,5.6,5.4,5.2,5.2,5.2,5.1,5.1,5.1,5.2],
  "2023": [5.5,5.6,5.4,5.3,5.1,5.1,5.0,5.0,5.0,5.0,5.0,5.1],
  "2024": [5.4,5.4,5.3,5.1,5.0,4.9,5.0,5.0,5.0,4.9,5.0,5.1],
  "2025": [5.4,5.5,5.4,5.2,5.1,5.1,5.4,5.5,5.6,5.6,5.6,5.7],
  "2026": [6.0,6.1,6.1,6.0,5.9,5.8,5.8,5.8,5.8,5.8]
};
DATA.months = ["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","paź","lis","gru"];

/* Stopa bezrobocia w województwach, październik 2026 — GUS */
DATA.regions = [
  { name: "wielkopolskie", rate: 3.8, change: 0.3, city: "Poznań" },
  { name: "mazowieckie", rate: 4.4, change: 0.1, city: "Warszawa" },
  { name: "śląskie", rate: 4.8, change: 0.5, city: "Katowice" },
  { name: "małopolskie", rate: 5.0, change: 0.4, city: "Kraków" },
  { name: "pomorskie", rate: 5.4, change: 0.2, city: "Gdańsk" },
  { name: "dolnośląskie", rate: 5.5, change: 0.3, city: "Wrocław" },
  { name: "lubuskie", rate: 5.9, change: 0.4, city: "Zielona Góra" },
  { name: "opolskie", rate: 6.2, change: 0.0, city: "Opole" },
  { name: "łódzkie", rate: 6.4, change: 0.2, city: "Łódź" },
  { name: "podlaskie", rate: 7.4, change: 0.1, city: "Białystok" },
  { name: "kujawsko-pomorskie", rate: 7.7, change: 0.0, city: "Bydgoszcz" },
  { name: "zachodniopomorskie", rate: 7.8, change: 0.4, city: "Szczecin" },
  { name: "lubelskie", rate: 8.0, change: 0.1, city: "Lublin" },
  { name: "świętokrzyskie", rate: 8.4, change: 0.3, city: "Kielce" },
  { name: "podkarpackie", rate: 9.0, change: 0.0, city: "Rzeszów" },
  { name: "warmińsko-mazurskie", rate: 9.3, change: 0.3, city: "Olsztyn" }
];

/* Kluczowe liczby — GUS / MRPiPS, stan na październik–listopad 2026 */
DATA.facts = [
  { value: "5,8%", label: "stopa bezrobocia rejestrowanego", note: "październik 2026, Polska", src: "GUS" },
  { value: "905,3 tys.", label: "osób bezrobotnych", note: "koniec października 2026", src: "GUS" },
  { value: "4 806 zł", label: "płaca minimalna brutto", note: "od 1 stycznia 2026", src: "MRPiPS" },
  { value: "31,40 zł", label: "minimalna stawka godzinowa", note: "umowy zlecenia i usługi", src: "MRPiPS" },
  { value: "7 530 zł", label: "mediana wynagrodzeń brutto", note: "marzec 2026, gospodarka narodowa", src: "GUS" },
  { value: "37,3 mln", label: "ludności Polski", note: "koniec 2025 r.", src: "GUS" },
  { value: "21,7 mln", label: "osób w wieku produkcyjnym", note: "58,2% ludności, 2025", src: "GUS" },
  { value: "≈44 lata", label: "mediana wieku mieszkańca", note: "2025 r.", src: "GUS" }
];

/* Typy umów — Kodeks pracy / PIP / biznes.gov.pl */
DATA.contracts = [
  {
    id: "uop",
    name: "Umowa o pracę na czas nieokreślony",
    short: "Etat bez terminu",
    law: "art. 25 § 1 Kodeksu pracy",
    stability: 5,
    earnings: 2,
    rights: ["płatny urlop 20 lub 26 dni", "wynagrodzenie chorobowe i zasiłek", "odprawa i okres wypowiedzenia", "ochrona przed zwolnieniem (m.in. ciąża)", "pełne składki ZUS"],
    gaps: ["najdłuższa rekrutacja", "wynagrodzenie bywa niższe niż na B2B"],
    note: "Najbezpieczniejsza forma. Pracodawca nie może jej rozwiązać bez przyczyny i zachowania trybu z Kodeksu pracy.",
    net: "≈72–75% kwoty brutto"
  },
  {
    id: "uot",
    name: "Umowa o pracę na czas określony",
    short: "Etat z terminem",
    law: "art. 25 § 1 Kodeksu pracy",
    stability: 3,
    earnings: 2,
    rights: ["urlop i zwolnienie chorobowe", "pełne składki ZUS", "okres wypowiedzenia zależy od stażu"],
    gaps: ["kończy się z upływem terminu", "mniejsza ochrona przy redukcji"],
    note: "Po 3 miesiącach obowiązkowa informacja o warunkach zatrudnienia. Łączny czas umów terminowych u jednego pracodawcy jest ograniczony.",
    net: "≈72–75% kwoty brutto"
  },
  {
    id: "proba",
    name: "Umowa na okres próbny",
    short: "Sprawdzenie współpracy",
    law: "art. 25 § 1 Kodeksu pracy",
    stability: 2,
    earnings: 2,
    rights: ["urlop proporcjonalny", "zwolnienie chorobowe", "pełne składki ZUS"],
    gaps: ["maks. 3 miesiące (do 1 mies. przy krótszych umowach)", "łatwe rozstanie po okresie wypowiedzenia"],
    note: "Może poprzedzać każdą inną umowę. To nadal umowa o pracę — z prawem do urlopu i chorobowego.",
    net: "≈72–75% kwoty brutto"
  },
  {
    id: "zlecenie",
    name: "Umowa zlecenia",
    short: "Cywilnoprawna, elastyczna",
    law: "Kodeks cywilny + ustawa o minimalnym wynagrodzeniu",
    stability: 2,
    earnings: 3,
    rights: ["minimalna stawka godzinowa 31,40 zł", "składki emerytalne, rentowe i wypadkowe", "możliwe dobrowolne chorobowe"],
    gaps: ["brak urlopu z Kodeksu pracy", "brak odprawy i ochrony przed zwolnieniem", "brak wynagrodzenia za czas choroby bez dobrowolnej składki"],
    note: "Zleceniodawca nie może narzucać pełnego podporządkowania typowego dla etatu — to sygnał, że powinna być umowa o pracę.",
    net: "≈80–85% kwoty brutto"
  },
  {
    id: "dzielo",
    name: "Umowa o dzieło",
    short: "Efekt, nie proces",
    law: "Kodeks cywilny",
    stability: 1,
    earnings: 3,
    rights: ["wynagrodzenie za konkretny efekt", "zwykle bez składek ZUS po stronie wykonawcy"],
    gaps: ["brak urlopu, chorobowego i minimalnej stawki", "ryzyko poprawiania dzieła na własny koszt"],
    note: "Rozliczana za wykonanie oznaczonego dzieła. Nie obejmuje minimalnej stawki godzinowej ani praw pracowniczych.",
    net: "≈90% kwoty brutto (bez ZUS)"
  },
  {
    id: "b2b",
    name: "Współpraca B2B (samozatrudnienie)",
    short: "Dwie firmy, nie praca",
    law: "swoboda działalności gospodarczej",
    stability: 2,
    earnings: 4,
    rights: ["wyższe stawki i elastyczność", "możliwość wyboru formy opodatkowania"],
    gaps: ["brak urlopu i płatnego chorobowego", "składki i koszty po Twojej stronie", "brak ochrony przed rozwiązaniem umowy"],
    note: "Dopuszczalna, gdy naprawdę działasz samodzielnie i ponosisz ryzyko. Jeśli wykonujesz polecenia jak pracownik — PIP może zakwestionować model.",
    net: "≈85–90% faktury minus składki i koszty"
  }
];

/* Formy wsparcia — PUP, MRPiPS, OHP, PFRON, EFS+ i inne */
DATA.support = [
  {
    cat: "finanse",
    title: "Jednorazowe środki na własną firmę",
    who: "Osoby bezrobotne zarejestrowane w PUP",
    amount: "do 6-krotności przeciętnego wynagrodzenia (ustawowo), w praktyce 25–45 tys. zł",
    what: "Bezzwrotna dotacja z Funduszu Pracy na wyposażenie, maszyny, materiały, pomoc prawną i doradztwo przy zakładaniu działalności.",
    how: "Zarejestruj się w PUP, złóż wniosek z biznesplanem i kosztorysem w ogłoszonym naborze, ustanów zabezpieczenie umowy.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — PUP"
  },
  {
    cat: "szkolenia",
    title: "Bon szkoleniowy / bon na kształcenie ustawiczne",
    who: "Bezrobotni i poszukujący pracy",
    amount: "do wysokości przeciętnego wynagrodzenia na szkolenia, studia podyplomowe, certyfikaty",
    what: "PUP finansuje wybrane przez Ciebie szkolenie, które podnosi szanse na zatrudnienie.",
    how: "Wniosek do powiatowego urzędu pracy z uzasadnieniem wyboru szkolenia i jego kosztorysem.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — PUP"
  },
  {
    cat: "szkolenia",
    title: "Krajowy Fundusz Szkoleniowy (KFS)",
    who: "Pracodawcy, także mikrofirmy i osoby samozatrudnione",
    amount: "do 90% kosztów dla firm do 9 osób, do 70% dla pozostałych (max 200% przeciętnego wynagrodzenia)",
    what: "Dofinansowanie szkoleń pracowników, w tym branż deficytowych na lokalnym rynku.",
    how: "Wniosek pracodawcy do PUP w ramach naboru; priorytety KFS ogłasza MRPiPS.",
    src: "https://www.gov.pl/web/rodzina/krajowy-fundusz-szkoleniowy-fundusz-pracy",
    srcName: "MRPiPS — KFS"
  },
  {
    cat: "zatrudnienie",
    title: "Staż",
    who: "Bezrobotni do 30. roku życia (oraz inne grupy w projektach EFS+)",
    amount: "stypendium ok. 1 200–2 000 zł miesięcznie + składka",
    what: "3–6 miesięcy praktyki u pracodawcy z opieką opiekuna stażu i możliwością późniejszego zatrudnienia.",
    how: "Wniosek pracodawcy do PUP; Ty wybierasz ofertę stażu spośród dostępnych.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — PUP"
  },
  {
    cat: "zatrudnienie",
    title: "Prace interwencyjne i roboty publiczne",
    who: "Osoby w szczególnej sytuacji na rynku pracy",
    amount: "refundacja części wynagrodzenia przez 6–12 miesięcy",
    what: "Pracodawca dostaje dopłatę do Twojego wynagrodzenia, Ty — legalne zatrudnienie i staż pracy.",
    how: "PUP kieruje na podstawie wniosku pracodawcy i Twojej rejestracji.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — PUP"
  },
  {
    cat: "zatrudnienie",
    title: "Bon na zasiedlenie",
    who: "Bezrobotni podejmujący pracę min. 80 km od domu",
    amount: "do 200% przeciętnego wynagrodzenia (najczęściej 10–12 tys. zł w naborach 2026)",
    what: "Jednorazowe wsparcie na koszty przeprowadzki i mieszkania przy nowej pracy.",
    how: "Umowa z pracodawcą, wniosek do PUP, potem dokumenty potwierdzające zatrudnienie i zamieszkanie.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — PUP"
  },
  {
    cat: "finanse",
    title: "Zasiłek dla bezrobotnych",
    who: "Bezrobotni spełniający warunek stażu (min. 365 dni pracy w 18 miesiącach)",
    amount: "1 783,90 zł brutto miesięcznie (podstawa, stan na lipiec 2026)",
    what: "Świadczenie wypłacane przez 6–12 miesięcy zależnie od stażu i regionu.",
    how: "Rejestracja w PUP i złożenie wniosku o zasiłek; wypłata po 7 dniach od rejestracji.",
    src: "https://katowice.praca.gov.pl/strona-glowna/-/asset_publisher/I1DnncZaRrw7/content/bon-na-zasiedlenie?p_r_p_assetEntryId=39461795",
    srcName: "PUP Katowice — stawki 2026"
  },
  {
    cat: "szkolenia",
    title: "Szkolenia i poradnictwo zawodowe w PUP",
    who: "Wszyscy zarejestrowani bezrobotni i poszukujący pracy",
    amount: "bezpłatnie",
    what: "Bilans kompetencji, doradca zawodowy, szkolenia grupowe, pomoc w napisaniu CV i listu motywacyjnego.",
    how: "Zgłoś się do doradcy zawodowego w swoim PUP — bezpłatnie, także bez prawa do zasiłku.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — poradnictwo"
  },
  {
    cat: "mlodzi",
    title: "Ochotnicze Hufce Pracy (OHP)",
    who: "Młodzież od 15 do 25 lat, w tym osoby zagrożone wykluczeniem",
    amount: "bezpłatne szkolenia, stypendia, kursy zawodowe",
    what: "Pomoc w zdobyciu zawodu, ukończeniu edukacji, pośrednictwo pracy i wsparcie wychowawcze.",
    how: "Kontakt z lokalnym ośrodkiem OHP lub przez stronę ohp.pl.",
    src: "https://psz.praca.gov.pl/pl/rynek-pracy/instytucje/ochotnicze-hufce-pracy",
    srcName: "PSZ — OHP"
  },
  {
    cat: "niepelnosprawni",
    title: "Wsparcie PFRON",
    who: "Osoby z niepełnosprawnością i pracodawcy",
    amount: "dofinansowanie do wynagrodzeń, sprzętu, oprogramowania i turnusów",
    what: "Państwowy Fundusz Rehabilitacji Osób Niepełnosprawnych finansuje likwidację barier i aktywizację zawodową.",
    how: "Wniosek przez pracodawcę lub bezpośrednio do PFRON / lokalnego oddziału.",
    src: "https://www.pfron.org.pl/",
    srcName: "PFRON"
  },
  {
    cat: "finanse",
    title: "Pożyczka na start z urzędu pracy",
    who: "Bezrobotni i poszukujący pracy",
    amount: "do 20-krotności przeciętnego wynagrodzenia, oprocentowanie ok. 0,5%",
    what: "Nisko oprocentowana pożyczka z Funduszu Pracy na rozpoczęcie działalności gospodarczej.",
    how: "Wniosek w PUP, umowa i zabezpieczenie; środki zwracane w ratach.",
    src: "https://psz.praca.gov.pl/",
    srcName: "praca.gov.pl — PUP"
  },
  {
    cat: "organizacje",
    title: "Fundacje i stowarzyszenia aktywizujące",
    who: "Osoby zagrożone wykluczeniem, kobiety wracające na rynek, migranci",
    amount: "bezpłatne kursy, mentoring, wsparcie prawne",
    what: "Organizacje pozarządowe (m.in. Fundacja Aktywizacja, Caritas, lokalne NGO) prowadzą projekty EFS+ z doradztwem i stażami.",
    how: "Szukaj projektów „EFS+ aktywizacja” w swojej gminie lub zapytaj w PUP o organizacje partnerskie.",
    src: "https://www.efs.gov.pl/",
    srcName: "Fundusze Europejskie (EFS+)"
  },
  {
    cat: "organizacje",
    title: "EURES — praca w Unii Europejskiej",
    who: "Osoby szukające pracy w UE/EOG",
    amount: "bezpłatnie",
    what: "Europejski portal ofert pracy, doradztwo i pomoc w uznaniu kwalifikacji za granicą.",
    how: "Rejestracja na eures.europa.eu i kontakt z doradcą EURES w WUP.",
    src: "https://eures.europa.eu/index_pl",
    srcName: "EURES"
  },
  {
    cat: "prawo",
    title: "Bezpłatna pomoc prawna i PIP",
    who: "Pracownicy, zleceniobiorcy, osoby w sporze z pracodawcą",
    amount: "bezpłatnie",
    what: "Punkty bezpłatnej pomocy prawnej, skargi do Państwowej Inspekcji Pracy, porady dotyczące umów i zaległych wypłat.",
    how: "Zgłoszenie do PIP online lub wizyta w punkcie nieodpłatnej pomocy prawnej (lista na gov.pl).",
    src: "https://www.pip.gov.pl/",
    srcName: "PIP"
  }
];

/* Oferty pracy — widełki orientacyjne na podstawie median GUS (marzec 2026) */
DATA.offers = [
  { role: "Specjalista ds. obsługi klienta", sector: "handel", contract: "uop", low: 5400, high: 6600, req: 25, demand: "zrównoważony", tags: ["komunikacja", "CRM"] },
  { role: "Księgowy/a samodzielny/a", sector: "finanse", contract: "uop", low: 8000, high: 11000, req: 55, demand: "deficyt", tags: ["księgowość", "podatki"] },
  { role: "Programista/a backend", sector: "it", contract: "b2b", low: 14000, high: 21000, req: 70, demand: "zrównoważony", tags: ["Python", "SQL"] },
  { role: "Tester/ka oprogramowania", sector: "it", contract: "uop", low: 8500, high: 12500, req: 45, demand: "deficyt", tags: ["QA", "automatyzacja"] },
  { role: "Elektryk/elektryczka", sector: "budownictwo", contract: "uop", low: 6500, high: 9500, req: 35, demand: "deficyt", tags: ["uprawnienia SEP", "instalacje"] },
  { role: "Kierowca samochodu ciężarowego", sector: "transport", contract: "zlecenie", low: 7000, high: 10000, req: 30, demand: "deficyt", tags: ["prawo jazdy C+E", "karta kierowcy"] },
  { role: "Magazynier/ka", sector: "transport", contract: "zlecenie", low: 5000, high: 6200, req: 15, demand: "deficyt", tags: ["WMS", "wózek widłowy"] },
  { role: "Pielęgniarka/pielęgniarz", sector: "zdrowie", contract: "uop", low: 8000, high: 11500, req: 50, demand: "deficyt", tags: ["prawo wykonywania zawodu"] },
  { role: "Ratownik medyczny", sector: "zdrowie", contract: "uop", low: 6800, high: 9000, req: 40, demand: "deficyt", tags: ["KPP", "dyżury"] },
  { role: "Nauczyciel/ka przedszkola", sector: "edukacja", contract: "uop", low: 5800, high: 7600, req: 40, demand: "deficyt", tags: ["pedagogika", "praca z dziećmi"] },
  { role: "Psycholog/terapeuta", sector: "zdrowie", contract: "b2b", low: 7000, high: 12000, req: 55, demand: "deficyt", tags: ["certyfikat", "superwizja"] },
  { role: "Kucharz/kucharka", sector: "gastronomia", contract: "uop", low: 5200, high: 7200, req: 25, demand: "deficyt", tags: ["HACCP", "menu"] },
  { role: "Mechanik samochodowy", sector: "przemysł", contract: "uop", low: 6000, high: 8500, req: 30, demand: "deficyt", tags: ["diagnostyka", "naprawy"] },
  { role: "Spawacz/spawaczka", sector: "przemysł", contract: "zlecenie", low: 7000, high: 10500, req: 35, demand: "deficyt", tags: ["MAG", "uprawnienia"] },
  { role: "Operator/ka CNC", sector: "przemysł", contract: "uop", low: 6500, high: 8800, req: 30, demand: "zrównoważony", tags: ["G-code", "pomiary"] },
  { role: "Specjalista ds. marketingu", sector: "profesjonalne", contract: "uop", low: 6500, high: 9500, req: 40, demand: "zrównoważony", tags: ["SEO", "kampanie"] },
  { role: "Analityk/analistka danych", sector: "it", contract: "uop", low: 10000, high: 15000, req: 55, demand: "zrównoważony", tags: ["SQL", "Power BI"] },
  { role: "Pracownik biurowy / asystent", sector: "administracja", contract: "zlecenie", low: 4806, high: 6000, req: 10, demand: "zrównoważony", tags: ["MS Office", "organizacja"] },
  { role: "Recepcjonista/ka", sector: "gastronomia", contract: "zlecenie", low: 4806, high: 5800, req: 10, demand: "zrównoważony", tags: ["obsługa gości", "język obcy"] },
  { role: "Sprzedawca/sprzedawczyni", sector: "handel", contract: "uop", low: 4806, high: 6200, req: 10, demand: "zrównoważony", tags: ["obsługa kasy", "doradztwo"] },
  { role: "Monter instalacji budowlanych", sector: "budownictwo", contract: "uop", low: 6200, high: 8500, req: 30, demand: "deficyt", tags: ["hydraulika", "CO"] },
  { role: "Opiekun/ka osoby starszej", sector: "zdrowie", contract: "zlecenie", low: 5200, high: 7000, req: 15, demand: "deficyt", tags: ["empatia", "pierwsza pomoc"] },
  { role: "Nauczyciel/ka przedmiotów zawodowych", sector: "edukacja", contract: "uop", low: 6800, high: 9000, req: 50, demand: "deficyt", tags: ["kwalifikacje branżowe"] },
  { role: "Kierownik/ka zmiany w produkcji", sector: "przemysł", contract: "uop", low: 8000, high: 11000, req: 50, demand: "zrównoważony", tags: ["lean", "zespół"] }
];

DATA.sectors = {
  handel: { name: "Handel", median: 6826 },
  finanse: { name: "Finanse", median: 13752 },
  it: { name: "IT i komunikacja", median: 14477 },
  budownictwo: { name: "Budownictwo", median: 6842 },
  transport: { name: "Transport i logistyka", median: 7511 },
  zdrowie: { name: "Ochrona zdrowia", median: 9629 },
  edukacja: { name: "Edukacja", median: 9313 },
  gastronomia: { name: "Gastronomia", median: 4963 },
  przemysł: { name: "Przemysł", median: 7559 },
  profesjonalne: { name: "Usługi profesjonalne", median: 9420 },
  administracja: { name: "Administracja", median: 8914 }
};

/* Persony startowe */
DATA.personas = [
  {
    id: "absolwent",
    name: "Absolwent/ka",
    age: 23,
    desc: "Po studiach, bez doświadczenia, z energią i tanim mieszkaniem na garnuszku rodziców.",
    cash: 4200, energy: 92, skills: 28, network: 22, cv: 15, cost: 2100,
    bonus: "Możesz liczyć na staż i bon szkoleniowy.",
    icon: "🎓"
  },
  {
    id: "pracujacy",
    name: "Osoba pracująca",
    age: 34,
    desc: "Masz etat, ale pensja nie nadąża za kosztami. Chcesz zmiany — mądrze, bez skoku na główkę.",
    cash: 11800, energy: 74, skills: 56, network: 46, cv: 40, cost: 3200,
    bonus: "Zaczynasz zatrudniona/y: 5 300 zł netto, UoP.",
    job: { role: "Specjalista ds. obsługi klienta", contract: "uop", pay: 5300, sector: "handel" },
    icon: "💼"
  },
  {
    id: "rodzic",
    name: "Rodzic wracający na rynek",
    age: 38,
    desc: "Trzy lata przerwy na opiekę nad dzieckiem. Kompetencje są, pewność siebie mniejsza.",
    cash: 8600, energy: 62, skills: 42, network: 31, cv: 25, cost: 3400,
    bonus: "Możesz wybrać elastyczne formy pracy i wsparcie w powrocie.",
    icon: "🚼"
  },
  {
    id: "50plus",
    name: "Osoba 55+",
    age: 57,
    desc: "Długie doświadczenie, ale rekruterzy patrzą na metrykę.Twoja przewaga: kompetencje i sieć kontaktów.",
    cash: 15400, energy: 68, skills: 66, network: 38, cv: 45, cost: 2800,
    bonus: "Masz najwyższe kompetencje — i największe ryzyko uprzedzeń.",
    icon: "🧭"
  }
];

/* Wydarzenia losowe */
DATA.events = [
  {
    id: "b2b",
    title: "Rekruter proponuje B2B",
    text: "„U nas wszyscy są na B2B, dostaniesz 20% więcej na fakturze.” Brzmi dobrze, ale urlop i chorobowe znikają.",
    when: "any",
    options: [
      { label: "Zgadzam się na B2B", effects: { cash: 900, stability: -12, skills: 2 }, result: "Podpisujesz kontrakt B2B. Więcej na fakturze, ale bez urlopu i ochrony." },
      { label: "Proszę o umowę o pracę", effects: { stability: 10, network: 3 }, result: "Pracodawca się waha. Wiesz przynajmniej, na czym stoisz — i masz prawo do urlopu." }
    ],
    tip: "B2B to umowa dwóch firm. Jeśli wykonujesz polecenia jak pracownik, PIP może uznać, że powinna być umowa o pracę.",
    src: "https://www.pip.gov.pl/dla-pracownikow/niezbednik-pracownika/formy-zatrudnienia-oraz-podstawowe-prawa-i-obowiazki"
  },
  {
    id: "kfs",
    title: "Szkolenie z KFS",
    text: "Pracodawca chce wysłać Cię na kurs z Krajowego Funduszu Szkoleniowego. Pokrywa 70–90% kosztów.",
    when: "employed",
    options: [
      { label: "Idę na szkolenie", effects: { skills: 9, energy: -8, cash: -300 }, result: "Nowe kwalifikacje. KFS sfinansował większość kosztów." },
      { label: "Wolę zostać przy projektach", effects: { stability: 4, energy: 2 }, result: "Zostajesz przy bieżących zadaniach. Spokojnie, ale bez nowych kompetencji." }
    ],
    tip: "KFS finansuje kształcenie ustawiczne pracowników — do 90% kosztów dla firm zatrudniających do 9 osób.",
    src: "https://www.gov.pl/web/rodzina/krajowy-fundusz-szkoleniowy-fundusz-pracy"
  },
  {
    id: "choroba",
    title: "Grypa w środku sezonu",
    text: "Trzy dni w łóżku. Zależy, jaką masz umowę — i czy w ogóle dostaniesz za te dni pieniądze.",
    when: "any",
    options: [
      { label: "Biorę zwolnienie", effects: { energy: 14, cash: -250, stability: 2 }, result: "Zdrowie ważniejsze. Na etacie część wynagrodzenia pokrywa pracodawca i ZUS." },
      { label: "Pracuję zdalnie", effects: { energy: -12, cash: 0, skills: 1 }, result: "Bohaterstwo kosztuje energię. Granica wypalenia jest bliżej, niż myślisz." }
    ],
    tip: "Wynagrodzenie chorobowe przysługuje na umowie o pracę. Na zleceniu — tylko przy dobrowolnej składce chorobowej.",
    src: "https://www.pip.gov.pl/dla-pracownikow/niezbednik-pracownika/formy-zatrudnienia-oraz-podstawowe-prawa-i-obowiazki"
  },
  {
    id: "zwolnienie",
    title: "Restrukturyzacja w firmie",
    text: "Szef ogłasza redukcję. Twoje stanowisko jest „do przeglądu”.",
    when: "employed",
    options: [
      { label: "Negocjuję odprawę", effects: { cash: 4200, stability: -8, energy: -10 }, result: "Dostajesz odprawę i świadectwo pracy. Czas na nowy rozdział." },
      { label: "Walczę o zostanie", effects: { stability: 6, energy: -14, network: 2 }, result: "Zostajesz, ale atmosfera gęstnieje. Warto równolegle rozglądać się za ofertami." }
    ],
    tip: "Przy zwolnieniu z przyczyn zakładu pracy przysługuje odprawa zależna od stażu — od 1- do 3-miesięcznego wynagrodzenia.",
    src: "https://www.pip.gov.pl/"
  },
  {
    id: "bon",
    title: "Praca 120 km dalej",
    text: "Dobra oferta w innym mieście. Przeprowadzka kosztuje, ale urząd pracy ma bon na zasiedlenie.",
    when: "unemployed",
    options: [
      { label: "Składam wniosek o bon", effects: { cash: 8000, energy: -6, network: 5 }, result: "Dostajesz bon na zasiedlenie i przeprowadzasz się do pracy." },
      { label: "Zostaję na miejscu", effects: { energy: 3, stability: 2 }, result: "Zostajesz. Mniej stresu, ale rynek lokalny jest węższy." }
    ],
    tip: "Bon na zasiedlenie: do 200% przeciętnego wynagrodzenia, przy pracy min. 80 km od domu lub ponad 3 godz. dojazdu dziennie.",
    src: "https://psz.praca.gov.pl/"
  },
  {
    id: "nadgodziny",
    title: "Nadgodziny przed deadline",
    text: "Szef prosi o zostanie po godzinach. „To tylko ten tydzień” — słyszysz trzeci raz w miesiącu.",
    when: "employed",
    options: [
      { label: "Zostaję i liczę nadgodziny", effects: { cash: 700, energy: -16, stability: 1 }, result: "Dodatek wpada na konto, ale energia spada. Na etacie nadgodziny są płatne lub do odbioru." },
      { label: "Odmawiam i wychodzę", effects: { energy: 6, stability: -4 }, result: "Granice postawione. Nie każdy pracodawca to lubi, ale prawo stoi po Twojej stronie." }
    ],
    tip: "Praca nadliczbowa na etacie jest limitowana i rekompensowana dodatkiem lub czasem wolnym. Na zleceniu — zależy od umowy.",
    src: "https://www.pip.gov.pl/"
  },
  {
    id: "ai",
    title: "AI przejmuje część zadań",
    text: "W firmie wdrażają narzędzia AI. Część obowiązków znika, pojawiają się nowe.",
    when: "any",
    options: [
      { label: "Uczę się narzędzi AI", effects: { skills: 10, energy: -8, cash: -400 }, result: "Zyskujesz kompetencję, której szukają pracodawcy." },
      { label: "Czekam, aż sytuacja się wyjaśni", effects: { stability: -6, energy: 4 }, result: "Czas płynie. Automatyzacja nie zapyta o zgodę." }
    ],
    tip: "Kompetencje cyfrowe są dziś w czołówce wymagań rekruterów — niezależnie od branży.",
    src: "https://barometrzawodow.pl/"
  },
  {
    id: "zlecenie",
    title: "Zleceniodawca zalega z wypłatą",
    text: "Minął termin, faktura nieopłacona. Telefon milczy.",
    when: "any",
    options: [
      { label: "Wysyłam wezwanie do zapłaty", effects: { cash: 500, network: -2, stability: 3 }, result: "Pieniądze w końcu wpływają. Dokumentacja i termin to Twoja przewaga." },
      { label: "Odpuszczam, żeby nie psuć relacji", effects: { cash: -900, stability: -6 }, result: "Stracisz pieniądze i szacunek. Warto znać swoje prawa." }
    ],
    tip: "Przy umowie zlecenia i B2B brak ochrony pracowniczej — ale należności można dochodzić na drodze cywilnej.",
    src: "https://www.pip.gov.pl/"
  },
  {
    id: "rodzina",
    title: "Opieka nad bliskim",
    text: "Mama trafia do szpitala. Ktoś musi ogarnąć dom i formalności.",
    when: "any",
    options: [
      { label: "Biorę kilka dni wolnego", effects: { energy: 8, cash: -600, stability: 2 }, result: "Na etacie możesz wykorzystać urlop na żądanie lub opiekę. Życie dzieje się poza kalendarzem." },
      { label: "Łączę pracę z opieką", effects: { energy: -18, cash: 0, stability: -5 }, result: "Wszystko na raz. Uwaga na wypalenie." }
    ],
    tip: "Pracownik ma prawo do urlopu na żądanie (4 dni w roku) i zwolnienia na opiekę nad dzieckiem do 14 lat (2 dni).",
    src: "https://www.pip.gov.pl/"
  },
  {
    id: "deficyt",
    title: "Deficyt na rynku lokalnym",
    text: "Barometr zawodów wskazuje, że w Twojej okolicy brakuje rąk do pracy w kilku branżach.",
    when: "unemployed",
    options: [
      { label: "Sprawdzam zawody deficytowe", effects: { skills: 3, network: 4, cash: -150 }, result: "Widzisz, gdzie pracodawcy walczą o ludzi. To argument w negocjacjach." },
      { label: "Trzymam się swojej ścieżki", effects: { energy: 2 }, result: "Nie każdy musi się przekwalifikować — ale warto znać mapę popytu." }
    ],
    tip: "W prognozie na 2026 r. deficytowe są m.in.: elektrycy, kierowcy ciężarówek, lekarze, magazynierzy, pielęgniarki, spawacze.",
    src: "https://barometrzawodow.pl/"
  }
];

/* Quiz */
DATA.quiz = [
  {
    q: "Czy umowa na okres próbny daje prawo do urlopu wypoczynkowego?",
    a: true,
    exp: "Tak. To nadal umowa o pracę — przysługuje urlop proporcjonalny, zwolnienie chorobowe i pełne składki.",
    src: "https://psz.praca.gov.pl/documents/47726/695264/Rodzaje+um%C3%B3w+przy+podejmowaniu+zatrudnienia+2026.pdf/5a4fe59e-9bb6-95f5-ae20-379c9988dba1"
  },
  {
    q: "Minimalna stawka godzinowa w 2026 roku wynosi 31,40 zł brutto.",
    a: true,
    exp: "Tak — od 1 stycznia 2026 r. stawka wynosi 31,40 zł, a minimalne wynagrodzenie za pracę 4 806 zł brutto.",
    src: "https://www.gov.pl/web/rodzina/minimalna-stawka-godzinowa"
  },
  {
    q: "Na umowie zlecenia pracodawca może narzucić Ci godziny i miejsce pracy jak na etacie.",
    a: false,
    exp: "Nie. Daleko idące podporządkowanie i szczegółowa organizacja pracy są cechami stosunku pracy. Jeśli tak wygląda zlecenie, PIP może je zakwestionować.",
    src: "https://www.biznes.gov.pl/pl/portal/0084"
  },
  {
    q: "Umowa o dzieło objęta jest minimalną stawką godzinową.",
    a: false,
    exp: "Nie. Minimalna stawka godzinowa dotyczy umów zlecenia i świadczenia usług, nie umowy o dzieło.",
    src: "https://www.pip.gov.pl/dla-pracownikow/niezbednik-pracownika/formy-zatrudnienia-oraz-podstawowe-prawa-i-obowiazki"
  },
  {
    q: "Stopa bezrobocia rejestrowanego w Polsce w październiku 2026 r. wyniosła 5,8%.",
    a: true,
    exp: "Tak — GUS podał 5,8%, czyli o 0,2 p.proc. więcej niż rok wcześniej. Bezrobotnych było 905,3 tys.",
    src: "https://ssgk.stat.gov.pl/Rynek_pracy.html"
  },
  {
    q: "W województwie warmińsko-mazurskim bezrobocie jest wyższe niż w wielkopolskim.",
    a: true,
    exp: "Tak. W październiku 2026 r. warmińsko-mazurskie miało 9,3%, a wielkopolskie 3,8% — najniżej w kraju.",
    src: "https://ssgk.stat.gov.pl/Rynek_pracy.html"
  },
  {
    q: "Pracodawca musi podpisać umowę przed pierwszym dniem pracy.",
    a: true,
    exp: "Tak. Umowa o pracę powinna być zawarta na piśmie przed dopuszczeniem do pracy; brak umowy to naruszenie przepisów.",
    src: "https://www.pip.gov.pl/dla-pracodawcow/niezbednik-pracodawcy/jak-zatrudnic-pracownika-w-ramach-umowy-o-prace"
  },
  {
    q: "Bon na zasiedlenie przysługuje, gdy podejmujesz pracę w tym samym mieście, w którym mieszkasz.",
    a: false,
    exp: "Nie. Warunkiem jest odległość min. 80 km lub ponad 3 godziny dojazdu dziennie do nowego miejsca pracy.",
    src: "https://psz.praca.gov.pl/"
  },
  {
    q: "W 2025 r. osób w wieku produkcyjnym było ok. 21,7 mln, czyli 58,2% ludności.",
    a: true,
    exp: "Tak. GUS wskazuje 21,7 mln osób w wieku produkcyjnym i systematyczne starzenie się zasobów pracy.",
    src: "https://ssgk.stat.gov.pl/Sytuacja_spo%C5%82eczno-gospodarcza_kraju_2025.pdf"
  },
  {
    q: "Na B2B masz prawo do płatnego urlopu wypoczynkowego z Kodeksu pracy.",
    a: false,
    exp: "Nie. B2B to współpraca dwóch firm — nie ma urlopu z Kodeksu pracy ani ochrony przed rozwiązaniem umowy.",
    src: "https://www.pip.gov.pl/dla-pracodawcow/pytania-i-odpowiedzi/jakie-sa-roznice-pomiedzy-umowa-o-prace-a-umowami-cywilnoprawnymi"
  },
  {
    q: "Mediana wynagrodzeń brutto w gospodarce narodowej w marcu 2026 r. była wyższa niż przeciętne wynagrodzenie.",
    a: false,
    exp: "Nie. Mediana wyniosła 7 530,45 zł, a przeciętne wynagrodzenie 9 698,95 zł — średnią podnoszą najwyższe pensje.",
    src: "https://publikacje.new.stat.gov.pl/file/225552/download?token=0KG2J5AC"
  },
  {
    q: "Staż z urzędu pracy jest dostępny wyłącznie dla osób po 30. roku życia.",
    a: false,
    exp: "Nie — staż kierowany jest przede wszystkim do osób do 30. roku życia, a w projektach EFS+ także do innych grup.",
    src: "https://psz.praca.gov.pl/"
  }
];

/* Poradnik */
DATA.guide = {
  cv: [
    "Jedna–dwie strony A4, jasny układ i odwrócona chronologia doświadczenia.",
    "Dopasuj słowa kluczowe do konkretnego ogłoszenia — rekruterzy i systemy ATS szukają ich najpierw.",
    "Pisz konkretami i liczbami: „obsługa 120 klientów dziennie” zamiast „dobra komunikacja”.",
    "Nie dodawaj zdjęcia, daty urodzenia ani stanu cywilnego, jeśli nie wymaga tego pracodawca.",
    "Sprawdź pisownię i poproś kogoś o przeczytanie. Błąd ortograficzny kosztuje więcej niż brak certyfikatu."
  ],
  cover: [
    "Maksymalnie jedna strona A4 — krótko, konkretnie, bez ogólników.",
    "Pierwszy akapit: na jakie stanowisko aplikujesz i skąd znasz ofertę.",
    "Drugi akapit: dlaczego właśnie Ty — doświadczenie, umiejętności, konkretny przykład.",
    "Trzeci akapit: dlaczego ta firma i gotowość do rozmowy.",
    "Nie powtarzaj CV. List ma uzupełniać życiorys, a nie być jego kopią."
  ],
  portfolio: [
    "Zbierz 3–5 najlepszych realizacji, nie wszystko, co zrobiłeś.",
    "Do każdej dodaj krótki opis: problem, Twoja rola, efekt.",
    "Jeśli nie masz realizacji komercyjnych, zrób projekt własny lub społeczny.",
    "Link do portfolio umieść w CV i na LinkedIn — musi działać na telefonie.",
    "Portfolio aktualizuj po każdym większym projekcie; nie czekaj na szukanie pracy."
  ],
  search: [
    "Łącz kanały: portale pracy, strony firm, PUP, LinkedIn, polecenia znajomych.",
    "Wysyłaj mniej aplikacji, ale dopasowanych — 10 dobrych bije 100 wysłanych w ciemno.",
    "Zapisuj, gdzie i kiedy wysłałeś dokumenty; po tygodniu delikatnie przypomnij się.",
    "Przygotuj 3 historie o sobie metodą STAR (sytuacja, zadanie, działanie, rezultat).",
    "Sprawdź pracodawcę w KRS i poczytaj opinie — zapytaj o umowę przed pierwszym dniem."
  ]
};

DATA.sources = [
  { name: "GUS — stopa bezrobocia rejestrowanego 1990–2026", url: "https://stat.gov.pl/obszary-tematyczne/rynek-pracy/bezrobocie-rejestrowane/stopa-bezrobocia-rejestrowanego-w-latach-1990-2026,4,1.html" },
  { name: "GUS — sytuacja społeczno-gospodarcza: rynek pracy (X 2026)", url: "https://ssgk.stat.gov.pl/Rynek_pracy.html" },
  { name: "GUS — sytuacja demograficzna Polski do 2025 r.", url: "https://stat.gov.pl/obszary-tematyczne/ludnosc/ludnosc/sytuacja-demograficzna-polski-do-2025-r-,40,6.html" },
  { name: "GUS — rozkład wynagrodzeń w gospodarce narodowej (III 2026)", url: "https://publikacje.new.stat.gov.pl/file/225552/download?token=0KG2J5AC" },
  { name: "MRPiPS — minimalne wynagrodzenie i stawka godzinowa 2026", url: "https://www.gov.pl/web/rodzina/minimalne-wynagrodzenie-za-prace" },
  { name: "Barometr zawodów 2026 — prognoza zapotrzebowania na zawody", url: "https://barometrzawodow.pl/" },
  { name: "PIP — formy zatrudnienia i podstawowe prawa", url: "https://www.pip.gov.pl/dla-pracownikow/niezbednik-pracownika/formy-zatrudnienia-oraz-podstawowe-prawa-i-obowiazki" },
  { name: "PIP — umowa o pracę a umowy cywilnoprawne (B2B)", url: "https://www.pip.gov.pl/dla-pracodawcow/pytania-i-odpowiedzi/jakie-sa-roznice-pomiedzy-umowa-o-prace-a-umowami-cywilnoprawnymi" },
  { name: "praca.gov.pl — formy wsparcia PUP", url: "https://psz.praca.gov.pl/" },
  { name: "MRPiPS — Krajowy Fundusz Szkoleniowy", url: "https://www.gov.pl/web/rodzina/krajowy-fundusz-szkoleniowy-fundusz-pracy" },
  { name: "Europass — kreator CV i listu motywacyjnego", url: "https://europass.europa.eu/pl/create-europass-cv" },
  { name: "EURES — praca w Unii Europejskiej", url: "https://eures.europa.eu/index_pl" },
  { name: "PFRON — wsparcie osób z niepełnosprawnościami", url: "https://www.pfron.org.pl/" }
];
