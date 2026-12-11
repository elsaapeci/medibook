# MediBook 

**MediBook** është një platformë web për kërkimin e mjekëve dhe rezervimin online të termineve mjekësore. Platforma synon të lehtësojë komunikimin ndërmjet pacientëve dhe mjekëve, duke mundësuar menaxhimin e termineve në mënyrë të thjeshtë dhe efikase.

## Funksionalitetet kryesore

- Regjistrimi dhe kyçja e pacientëve.
- Kërkimi dhe shfaqja e profileve të mjekëve.
- Shikimi i orareve të lira.
- Rezervimi i termineve online.
- Kontrollimi dhe anulimi i termineve.
- Menaxhimi i kërkesave për termine nga mjekët.
- Konfirmimi dhe refuzimi i kërkesave për termine.

## Rolet e përdoruesve

### Pacienti

- Regjistrohet dhe kyçet në platformë.
- Kërkon mjekë sipas specializimit.
- Shikon profilet dhe informacionet e mjekëve.
- Zgjedh datën dhe orarin e dëshiruar.
- Rezervon dhe menaxhon terminet e veta.
- Kontrollon statusin e kërkesave për termine.

### Mjeku

- Kyçet në portalin personal.
- Shikon kërkesat për termine.
- Kontrollon informacionet e pacientëve dhe termineve.
- Konfirmon ose refuzon kërkesat.
- Menaxhon orarin dhe profilin profesional.

## Mjekët e përfshirë në platformë

Projekti përmban pesë profile fillestare të mjekëve:

| Emri | Specializimi |
|---|---|
| Arben Krasniqi | Kardiologji |
| Liridona Berisha | Dermatologji |
| Besnik Gashi | Neurologji |
| Vjollca Hoxha | Pediatri |
| Driton Shala | Ortopedi |

## Teknologjitë e përdorura

| Teknologjia | Përdorimi |
|---|---|
| HTML | Struktura e faqeve |
| CSS | Dizajni dhe pamja vizuale |
| JavaScript | Funksionalitetet interaktive |
| Node.js | Mjedisi i ekzekutimit |
| Express.js | Zhvillimi i serverit dhe API-ve |
| MongoDB | Ruajtja e të dhënave |
| Mongoose | Komunikimi me databazën |
| JWT | Autentikimi i përdoruesve |
| bcryptjs | Hashimi i fjalëkalimeve |

## Kërkesat për instalim

Për ta ekzekutuar projektin nevojiten:

- Node.js
- npm
- MongoDB Community Server ose MongoDB Atlas
- Git (opsional, për shkarkimin e projektit)

## Instalimi i projektit

Fillimisht klono projektin nga GitHub:

```bash
git clone https://github.com/elsaapeci/medibook.git
```

Hyr në folderin e projektit:

```bash
cd MediBook
```

Hyr në folderin e backend-it:

```bash
cd backend
```

Instalo varësitë:

```bash
npm install
```

## Konfigurimi i databazës

MediBook përdor MongoDB për ruajtjen dhe menaxhimin e të dhënave.

Për konfigurimin e databazës, krijo skedarin `.env` brenda folderit `backend` dhe vendos parametrat e nevojshëm për lidhjen me MongoDB dhe funksionimin e serverit.

**Shënim:** Skedari `.env` përmban informacione private dhe nuk duhet të publikohet në GitHub.

## Përgatitja e të dhënave fillestare

Për të krijuar profilet dhe llogaritë fillestare të mjekëve, ekzekuto:

```bash
npm run seed:doctors
npm run seed:doctor-accounts
```

Këto komanda përgatisin të dhënat fillestare të mjekëve në databazë.

## Ekzekutimi i projektit

Për ta nisur platformën, ekzekuto:

```bash
npm run dev
```

Pas nisjes së serverit, hape platformën në shfletues përmes adresës së konfiguruar në projekt.

Për ta ndalur serverin, shtyp:

```bash
Ctrl + C
```

## API-të kryesore

| Metoda | Endpoint | Përshkrimi |
|---|---|---|
| POST | `/api/auth/register` | Regjistrimi i pacientit |
| POST | `/api/auth/login` | Kyçja në platformë |
| GET | `/api/auth/me` | Informacionet e përdoruesit |
| GET | `/api/doctors` | Lista e mjekëve |
| GET | `/api/doctors/:id` | Profili i mjekut |
| GET | `/api/doctors/:id/availability` | Orari i lirë |
| POST | `/api/appointments` | Rezervimi i terminit |
| GET | `/api/appointments/my` | Terminet e pacientit |
| PATCH | `/api/appointments/:id/cancel` | Anulimi i terminit |

## Struktura e projektit

```text
MediBook/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── seedDoctorAccounts.js
│   ├── seedDoctors.js
│   └── server.js
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   ├── .gitignore
│   └── index.html
│
├── .gitignore
└── README.md
```

## Qëllimi i projektit

MediBook është një projekt edukativ Full-Stack i zhvilluar për të demonstruar njohuritë në zhvillimin e aplikacioneve web, menaxhimin e databazave dhe krijimin e sistemeve për rezervimin online të termineve mjekësore.

Platforma synon të ofrojë një përvojë të thjeshtë, të organizuar dhe efikase për pacientët dhe mjekët.
