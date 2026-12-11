# MediBook

MediBook është platformë web për kërkimin e mjekëve dhe rezervimin online të termineve. Pacientët mund të shohin mjekët dhe oraret e tyre, të dërgojnë kërkesë për termin dhe të kontrollojnë statusin. Mjekët hyjnë në portalin e tyre për të shqyrtuar, konfirmuar ose refuzuar kërkesat.

## Rolet

### Pacienti

- Regjistrohet dhe kyçet në platformë.
- Kërkon mjekë dhe shikon profilet e tyre.
- Zgjedh datën dhe një orar të lirë për termin.
- Shikon dhe anulon terminet e veta.

### Mjeku

- Kyçet në portalin personal të mjekut.
- Shikon kërkesat për termine dhe informacionet e tyre.
- Konfirmon ose refuzon kërkesat.
- Menaxhon orarin dhe profilin profesional.

## Mjekët fillestarë

Projekti përmban pesë profile mjekësh:

1. Arben Krasniqi – Kardiologji
2. Liridona Berisha – Dermatologji
3. Besnik Gashi – Neurologji
4. Vjollca Hoxha – Pediatri
5. Driton Shala – Ortopedi

## Teknologjitë

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js dhe Express
- **Databaza:** MongoDB dhe Mongoose
- **Autentikimi:** JWT
- **Hashimi i fjalëkalimeve:** bcryptjs

## Çfarë nevojitet

Para nisjes, instalo:

- Node.js dhe npm
- MongoDB Community Server, ose krijo një databazë MongoDB Atlas
- Git, nëse dëshiron ta shkarkosh projektin nga GitHub

## Instalimi

Hape Git Bash në folderin e projektit dhe kalo te backend-i:

```bash
cd ~/Desktop/MediBook/backend
```

Instalo varësitë:

```bash
npm install
```

## Konfigurimi i databazës

Sigurohu që MongoDB është duke punuar. Për instalim lokal, krijo skedarin `backend/.env` dhe vendos:

```env
MONGO_URI=mongodb://127.0.0.1:27017/medibook
JWT_SECRET=vendos-nje-vlere-te-gjate-dhe-private
JWT_EXPIRES_IN=1d
PORT=5000
CLIENT_ORIGIN=http://localhost:5000
```

Nëse `backend/.env` ekziston tashmë, mos e zëvendëso pa ruajtur vlerat e tij. Nëse përdor MongoDB Atlas, vendos adresën e databazës Atlas te `MONGO_URI`.

**Mos e ngarko skedarin `.env` në GitHub.** Ai përmban konfigurime private. Projekti e përjashton këtë skedar përmes `.gitignore`.

## Përgatitja e mjekëve dhe llogarive

Nga folderi `backend`, ekzekuto komandat:

```bash
npm run seed:doctors
npm run seed:doctor-accounts
```

Komanda e parë përgatit pesë profilet e mjekëve në databazë. E dyta krijon ose kontrollon llogaritë e tyre. Nëse krijohen llogari të reja, kredencialet fillestare shfaqen në terminal; ruaji në vend të sigurt.

## Nisja e MediBook

Nise serverin nga folderi `backend`:

```bash
npm run dev
```

Serveri shërben edhe faqet e frontend-it, prandaj nuk nevojitet terminal i veçantë për frontend-in. Hape këtë adresë në shfletues:

[http://localhost:5000](http://localhost:5000)

Për ta kontrolluar nëse API-ja është aktive, hape:

[http://localhost:5000/api/health](http://localhost:5000/api/health)

Për ta ndalur serverin, kthehu në terminal dhe shtyp `Ctrl+C`.

## Komanda të tjera

Nise serverin pa nodemon:

```bash
npm start
```

Përgatit llogaritë e mjekëve duke rivendosur fjalëkalimin, vetëm nëse dëshiron t’i ndryshosh:

```bash
npm run seed:doctor-accounts -- --reset-password
```

## API kryesore

- `POST /api/auth/register` – regjistrimi i pacientit
- `POST /api/auth/login` – kyçja
- `GET /api/auth/me` – informacionet e përdoruesit të kyçur
- `GET /api/doctors` – lista e mjekëve
- `GET /api/doctors/:id` – profili i një mjeku
- `GET /api/doctors/:id/availability?date=YYYY-MM-DD` – oraret e lira
- `POST /api/appointments` – kërkesa për termin
- `GET /api/appointments/my` – terminet e pacientit të kyçur
- `PATCH /api/appointments/:id/cancel` – anulimi i terminit

## Struktura e projektit

```text
MediBook/
├── backend/
│   ├── config/          # Lidhja me MongoDB
│   ├── controllers/     # Logjika e API-së
│   ├── middleware/     # Autentikimi dhe kontrolli i roleve
│   ├── models/          # Modelet e databazës
│   ├── routes/          # Rrugët e API-së
│   ├── .env             # Konfigurimi privat, nuk ngarkohet në GitHub
│   ├── package.json
│   └── server.js        # Nis serverin dhe shërben frontend-in
└── frontend/
    ├── css/
    ├── js/
    └── index.html
```

## Qëllimi i projektit

MediBook është projekt edukativ full-stack që demonstron kërkimin e mjekëve, rezervimin e termineve dhe menaxhimin e tyre përmes një aplikacioni web.