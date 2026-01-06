# Quiz Maker - Aplikacija za kreiranje i rješavanje kvizova

Vue 3 aplikacija za kreiranje, uređivanje i rješavanje kvizova. Aplikacija omogućava korisnicima da kreiraju kvizove s pitanjima, recikliraju postojeća pitanja iz banke pitanja i rješavaju kvizove u slideshow formatu.

## Tehnologije

- **Vue 3** - Progresivni JavaScript framework
- **TypeScript** - Tipizirani JavaScript za bolju sigurnost tipova
- **Vite** - Brzi build tool i dev server
- **Vue Query (TanStack Query)** - State management za server state i caching
- **Vue Router** - Routing za single-page aplikaciju
- **Axios** - HTTP klijent za API pozive
- **Tailwind CSS** - Utility-first CSS framework
- **json-server** - Mock REST API server za razvoj

## Preduslovi

Prije pokretanja projekta, osigurajte da imate instalirano:

- **Node.js** (v18 ili noviji)
- **npm** ili **yarn**

## Instalacija

1. Klonirajte repozitorij ili preuzmite projekat
2. Instalirajte dependencies:

```bash
npm install
```

## Pokretanje projekta

Projekat zahtijeva pokretanje dva servera:

### 1. JSON Server (Backend API)

U jednom terminalu pokrenite json-server:

```bash
npm run server
```

Server će se pokrenuti na `http://localhost:4000` i koristiti `db.json` kao bazu podataka.

### 2. Development Server

U drugom terminalu pokrenite Vue development server:

```bash
npm run dev
```

Aplikacija će biti dostupna na `http://localhost:5173` (ili drugom portu ako je 5173 zauzet).

## Struktura projekta

```
quiz-maker-vue/
├── src/
│   ├── api/              # API pozivi (quizApi.ts)
│   ├── components/       # Vue komponente
│   ├── lib/             # Utility funkcije (http.ts, uid.ts)
│   ├── pages/            # Stranice aplikacije
│   ├── plugins/          # Vue plugin konfiguracije
│   ├── router/           # Vue Router konfiguracija
│   ├── stores/           # Pinia store-ovi
│   ├── types/            # TypeScript tipovi
│   └── style.css         # Globalni stilovi
├── db.json               # Mock baza podataka za json-server
└── package.json
```

## Funkcionalnosti

### Kreiranje kvizova

- Dodavanje novih pitanja
- Recikliranje postojećih pitanja iz banke pitanja
- Uređivanje naziva kviza

### Uređivanje kvizova

- Dodavanje novih pitanja
- Uklanjanje pitanja
- Modifikacija postojećih pitanja (kreira se novo pitanje)

### Rješavanje kvizova

- Slideshow format
- Otkrivanje odgovora na klik
- Navigacija kroz pitanja

### Banka pitanja

- Pregled svih dostupnih pitanja
- Pretraživanje pitanja
- Recikliranje pitanja u nove kvizove

## State Management

Aplikacija koristi **Vue Query (TanStack Query)** za upravljanje server state-om:

- **Automatičko caching** - Podaci se cacheiraju i ponovno koriste
- **Background refetching** - Automatsko osvježavanje podataka
- **Optimistic updates** - Optimistična ažuriranja za bolje UX
- **Error handling** - Automatsko rukovanje greškama

## TypeScript

Projekat je u potpunosti tipiziran TypeScript-om:

- **Striktni tipovi** - Sve komponente i funkcije imaju definirane tipove
- **Type safety** - Compile-time provjera grešaka
- **IntelliSense** - Bolja podrška u IDE-u

## JSON Server

**Zašto json-server?**

- **Brzi razvoj** - Nema potrebe za stvarnim backend-om tijekom razvoja
- **RESTful API** - Automatski generira REST endpoint-e
- **Mock podaci** - Lako testiranje s različitim scenarijima
- **Jednostavnost** - Jedan JSON fajl (`db.json`) kao baza podataka

Podaci se čuvaju u `db.json` fajlu i server radi na portu **4000**.

### API Endpoint-i

- `GET /quizzes` - Dohvati sve kvizove
- `GET /quizzes/:id` - Dohvati kviz po ID-u
- `POST /quizzes` - Kreiraj novi kviz
- `PUT /quizzes/:id` - Ažuriraj kviz
- `DELETE /quizzes/:id` - Obriši kviz
- `GET /questions` - Dohvati sva pitanja

````

## Stilizacija

Aplikacija koristi **Tailwind CSS v4** za stilizaciju:

- **Utility-first** - Brzo kreiranje UI-ja
- **Responsive design** - Automatski responsive layout
- **Customizacija** - Lako prilagođavanje dizajna

### Konfiguracija

```javascript
// tailwind.config.js
export default {
	content: ['./index.html', './src/**/*.{vue,js,ts}'],
};
````

## Build

Za produkcijski build:

```bash
npm run build
```

Build će kreirati optimizirane fajlove u `dist/` direktoriju.

Za preview produkcijskog build-a:

```bash
npm run preview
```

## Dependencies

### Glavne dependencies

- `vue` - Vue 3 framework
- `@tanstack/vue-query` - State management za server state
- `vue-router` - Routing
- `axios` - HTTP klijent
- `pinia` - State management (instaliran, ali se primarno koristi Vue Query)

### Dev dependencies

- `typescript` - TypeScript compiler
- `vite` - Build tool
- `vue-tsc` - TypeScript checker za Vue
- `tailwindcss` - CSS framework
- `json-server` - Mock API server

## Ključne značajke implementacije

### Normalizacija ID-eva

Aplikacija normalizira ID-eve iz json-server-a (koji mogu biti stringovi) u numeričke ID-eve za interno korištenje, dok zadržava originalne ID-eve za API pozive.

### Recikliranje pitanja

Pitanja se ne brišu iz sustava - samo se mijenja veza između kviza i pitanja. Ako se pitanje modificira, kreira se novo pitanje.

### Auto-scroll i fokus

Kada se dodaje novo pitanje, aplikacija automatski scrolla do novog pitanja i fokusira textarea za unos.

## Rješavanje problema

### JSON Server ne radi

Provjerite da li je json-server pokrenut na portu 4000:

```bash
npm run server
```

### Port već zauzet

Ako je port 4000 zauzet, možete promijeniti port u `package.json`:

```json
"server": "json-server --watch db.json --port 4001"
```

I ažurirati `baseURL` u `src/lib/http.ts`.

### TypeScript greške

Provjerite da li su svi tipovi ispravno definirani i pokrenite:

```bash
npm run build
```

Kreirano s Vue 3, TypeScript i Vite.
