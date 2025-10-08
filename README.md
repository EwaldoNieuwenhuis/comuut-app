# Comuut - Treinreis Tracker & Vertragings Notificatie App

Een moderne React-applicatie voor het plannen en monitoren van treinreizen met automatische vertragings-notificaties naar afspraak-deelnemers.

## 📱 Features

- **Dashboard**: Overzicht van al je reizen met status (actief, gepland, voltooid)
- **Reis Planner**: Plan nieuwe treinreizen met route selectie
- **Live Monitoring**: Monitor actieve reizen met real-time vertraging tracking
- **Auto-Notificaties**: Automatisch notificaties versturen naar afspraak-deelnemers bij vertragingen
- **Afspraak Beheer**: Per afspraak tracker activeren/deactiveren
- **Multi-Channel**: WhatsApp, Email en SMS notificaties
- **Instellingen**: Aanpasbare notificatie templates
- **Persoonlijke Welkom**: "Hallo Ingrid" met context-bewuste berichten
- **Mobile-First**: Volledig responsive design geoptimaliseerd voor mobiel

## ��️ Technologieën

- **React 19.1.1** met TypeScript
- **Vite 7.1.7** - Snelle development server
- **React Router DOM** - Client-side routing
- **Lucide React** - Modern icon library
- **QRCode** - QR code generatie voor persoonlijke profielen
- **LocalStorage** - Persistente data opslag

## 📦 Installatie

### Stap 1: Extract de ZIP
```bash
# Extract de comuut-app.zip naar een gewenste locatie
unzip comuut-app.zip
cd comuut-app
```

### Stap 2: Installeer Node.js
Zorg ervoor dat je **Node.js 18+** geïnstalleerd hebt.

Check je versie:
```bash
node --version  # Moet 18.0.0 of hoger zijn
npm --version
```

Download Node.js van: https://nodejs.org/

### Stap 3: Installeer Dependencies
```bash
npm install
```

Dit installeert alle benodigde packages uit package.json

### Stap 4: Start Development Server
```bash
npm run dev
```

De applicatie draait nu op: **http://localhost:5173**

## 🚀 NPM Scripts

```bash
npm run dev          # Start development server
npm run build        # Build voor productie
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 📁 Project Structuur

```
comuut-app/
├── src/
│   ├── screens/              # Alle pagina components
│   │   ├── Dashboard.tsx     # Hoofd dashboard
│   │   ├── Dashboard.css     # Dashboard styling (mobile-first)
│   │   ├── TripPlanner.tsx   # Reis planner
│   │   ├── TripPlanner.css
│   │   ├── ActiveTravel.tsx  # Live reis monitoring
│   │   ├── ActiveTravel.css
│   │   ├── Settings.tsx      # Notificatie instellingen
│   │   ├── Settings.css
│   │   ├── PersonProfile.tsx # Persoonlijk profiel met QR
│   │   └── PersonProfile.css
│   │
│   ├── types/                # TypeScript type definities
│   │   ├── trip.ts          # Trip interface
│   │   └── route.ts         # Route interface
│   │
│   ├── utils/               # Utility functies
│   │   ├── tripStorage.ts   # LocalStorage service
│   │   ├── appointmentMocker.ts  # 40+ diverse appointments
│   │   ├── personPool.ts    # 25 mock personen
│   │   └── routeData.ts     # Mock NS route data
│   │
│   ├── App.tsx              # Main app component met routing
│   ├── App.css              # Global app styling
│   ├── main.tsx             # React entry point
│   └── index.css            # Global CSS (mobile-first)
│
├── public/                  # Static assets
├── index.html              # HTML entry point
├── package.json            # Dependencies & scripts
├── tsconfig.json           # TypeScript config
├── vite.config.ts          # Vite config
└── README.md               # Dit bestand
```

## 🎨 Design System

### Kleuren
```css
--trustworthy-blue: #2D64A8    /* Primary brand color */
--dark-graphite: #333333        /* Text color */
--success-green: #27AE60        /* Success states */
```

### Moderne Gradient Theme
- **Blue → Green gradients** op knoppen en headers
- **Glassmorphism effects** op cards
- **Context-aware kleuren** (blauw voor gepland, groen voor actief)

## 📱 Mobile-First Approach

### Breakpoints
```css
/* Base: 320px - 639px (Mobile) */
/* Tablet: 640px+ */
/* Desktop: 1024px+ */
```

### Touch Optimalisaties
- **Minimum touch targets**: 44px (Apple guideline)
- **16px inputs** voorkomt iOS zoom
- **Smooth scrolling** geoptimaliseerd

## 💾 Data Persistentie

Alle data wordt opgeslagen in **LocalStorage**:
- Trips met appointments
- Tracker status per afspraak
- Notificatie instellingen

## 🎯 Key Features

### 1. Dashboard
- **Welkom bericht**: "Goedemorgen/middag/avond, Ingrid! 👋"
- **Status filtering**: All / Active / Planned / Completed
- **Stats cards**: Totaal actief, gepland, voltooid

### 2. Reis Planner
- **Veelgezochte routes** voorgeselecteerd
- **Appointment mocker**: 6-10 diverse afspraken:
  - 🏢 Werk: Meetings, presentaties, calls
  - 🏃 Sport: Sportschool, yoga
  - 👤 Privé: Kapper, boodschappen
  - 👨‍👩‍��‍👦 Familie: Kids ophalen, vrienden

### 3. Active Travel Monitor
- **Real-time delay** simulatie
- **Per-appointment tracker** met deelnemer selectie
- **Global tracker panel** overzicht

### 4. Notificatie Systeem
- **Multi-channel**: WhatsApp, Email, SMS
- **Template variabelen**: {naam}, {vertraging}, {aankomst}, {afspraak}

## 🔧 Troubleshooting

### Port al in gebruik?
```bash
npm run dev -- --port 3000
```

### Build errors?
```bash
rm -rf node_modules package-lock.json
npm install
```

### LocalStorage vol?
```javascript
// Browser console:
localStorage.clear()
```

## 🚀 Deployment

### Build voor Productie
```bash
npm run build
```

Dit maakt een `dist/` folder met geoptimaliseerde bestanden.

### Deploy Opties
- **Netlify**: Drag & drop `dist/` folder
- **Vercel**: `vercel --prod`
- **GitHub Pages**: Upload `dist/`

## 📝 Configuratie Aanpassen

### Verander gebruikersnaam
In `src/screens/Dashboard.tsx` regel 120:
```typescript
const userName = 'Ingrid'; // Verander naar gewenste naam
```

## 🎓 Concepten Gedemonstreerd

- ✅ React 19 met moderne hooks
- ✅ TypeScript voor type-safety
- ✅ React Router voor SPA routing
- ✅ LocalStorage persistentie
- ✅ Mobile-first responsive design
- ✅ Touch-optimized UX

---

**Versie**: 1.0.0  
**Status**: Production Ready 🚀
