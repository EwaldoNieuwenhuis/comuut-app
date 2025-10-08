# 📦 Comuut App - Installatie Instructies

Complete gids voor het opzetten van de Comuut applicatie zonder Git.

## ⚡ Quick Start (3 minuten)

```bash
# 1. Extract het archief
tar -xzf comuut-app.tar.gz
cd comuut-app

# 2. Installeer dependencies
npm install

# 3. Start de app
npm run dev

# 4. Open in browser
# http://localhost:5173
```

Klaar! De app draait nu. 🎉

---

## 📋 Volledige Installatie Stap-voor-Stap

### Vereisten

**Wat je nodig hebt:**
- ✅ Computer met Windows, macOS, of Linux
- ✅ Internet verbinding (voor npm install)
- ✅ Node.js 18 of nieuwer
- ✅ Ongeveer 300MB vrije schijfruimte

### Stap 1: Node.js Installeren

**Check eerst of je Node.js al hebt:**
```bash
node --version
npm --version
```

Als je versie **18.0.0 of hoger** ziet, ga naar Stap 2! ✅

**Installeer Node.js (als je het nog niet hebt):**

**Windows/Mac:**
1. Download van: https://nodejs.org/
2. Kies "LTS" versie (Long Term Support)
3. Run de installer
4. Herstart je terminal

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verificatie:**
```bash
node --version   # Moet v18.x.x of hoger tonen
npm --version    # Moet 9.x.x of hoger tonen
```

### Stap 2: Project Extract

**Je hebt het bestand:** `comuut-app.tar.gz`

**Extracteer het archief:**

**Linux/Mac:**
```bash
tar -xzf comuut-app.tar.gz
cd comuut-app
```

**Windows (met 7-Zip of WinRAR):**
1. Rechter-klik op `comuut-app.tar.gz`
2. Kies "Extract here" of "Extract to comuut-app/"
3. Open Command Prompt in de `comuut-app` folder

**Verificatie - je zou deze bestanden moeten zien:**
```
comuut-app/
├── src/
├── public/
├── package.json         ← Belangrijk!
├── index.html
├── vite.config.ts
└── README.md
```

### Stap 3: Dependencies Installeren

**In de comuut-app folder:**
```bash
npm install
```

**Wat gebeurt er nu?**
- ⏳ Duurt ongeveer 1-2 minuten
- 📦 Download ~200MB aan packages
- 📁 Maakt `node_modules/` folder aan
- 🔒 Maakt `package-lock.json` aan

**Output die je zou moeten zien:**
```
added 234 packages, and audited 235 packages in 45s

73 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

**Problemen? Zie Troubleshooting hieronder** 👇

### Stap 4: Start Development Server

```bash
npm run dev
```

**Je zou moeten zien:**
```
  VITE v7.1.9  ready in 523 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.x:5173/
```

**Open je browser en ga naar:** `http://localhost:5173`

🎉 **Success!** Je ziet nu het Comuut Dashboard!

### Stap 5: Verken de App

**Test deze features:**
1. **Dashboard** - Zie de welkom bericht "Hallo Ingrid! 👋"
2. **Nieuwe Reis** - Klik de grote blauwe knop
3. **Plan een reis** - Kies Amsterdam → Rotterdam
4. **Monitor** - Zie real-time vertraging simulatie
5. **Instellingen** - Pas notificatie kanalen aan

---

## 🔧 Troubleshooting

### Probleem: "npm: command not found"

**Oplossing:**
Node.js is niet goed geïnstalleerd.
1. Herinstalleer Node.js van nodejs.org
2. **Windows**: Herstart je computer
3. **Mac/Linux**: Run `source ~/.bashrc` of herstart terminal
4. Test opnieuw: `npm --version`

---

### Probleem: "Cannot find package.json"

**Oplossing:**
Je bent niet in de juiste folder.

```bash
# Check waar je bent
pwd  # (Mac/Linux)
cd   # (Windows shows current directory)

# Navigeer naar de juiste folder
cd pad/naar/comuut-app

# Verificeer dat package.json er is
ls package.json  # (Mac/Linux)
dir package.json  # (Windows)
```

---

### Probleem: "EACCES permission denied"

**Oplossing (Mac/Linux):**
```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules

# Probeer opnieuw
npm install
```

**Oplossing (Windows):**
Run Command Prompt als Administrator

---

### Probleem: "Port 5173 already in use"

**Oplossing:**
Vite kiest automatisch een andere poort (5174, 5175, etc.)

Of forceer een specifieke poort:
```bash
npm run dev -- --port 3000
```

---

### Probleem: "ERR_OSSL_EVP_UNSUPPORTED" (Node.js 17+)

**Oplossing:**
Dit is een OpenSSL compatibiliteit issue.

**Windows:**
```bash
set NODE_OPTIONS=--openssl-legacy-provider
npm run dev
```

**Mac/Linux:**
```bash
export NODE_OPTIONS=--openssl-legacy-provider
npm run dev
```

Of maak een `.env` file:
```bash
echo "NODE_OPTIONS=--openssl-legacy-provider" > .env
```

---

### Probleem: "npm install" blijft hangen

**Oplossing:**
```bash
# Stop het process (Ctrl+C)

# Clear npm cache
npm cache clean --force

# Verwijder lockfile
rm package-lock.json

# Probeer opnieuw
npm install
```

---

### Probleem: TypeScript errors bij npm run dev

**Oplossing:**
Dit is normaal tijdens development. De app werkt nog steeds!

Om errors te fixen:
```bash
# Check alle type errors
npx tsc --noEmit

# Of negeer ze (niet aanbevolen)
# In vite.config.ts, add: typescript: { noEmitOnError: false }
```

---

### Probleem: Blank white screen in browser

**Check:**
1. Browser console voor errors (F12)
2. Is de server nog aan het draaien?
3. Juiste URL? `http://localhost:5173`

**Oplossing:**
```bash
# Stop server (Ctrl+C)
# Clear browser cache (Ctrl+Shift+Delete)
# Restart server
npm run dev
```

---

## 📱 Testen op je Telefoon

**Wil je de app testen op je mobiel?**

1. **Check je lokale IP:**
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
# Of
ip addr show
```

Zoek naar iets zoals: `192.168.1.100`

2. **Start de app:**
```bash
npm run dev
```

Je ziet:
```
➜  Network: http://192.168.1.100:5173/
```

3. **Open op je telefoon:**
- Zorg dat telefoon op **zelfde WiFi** zit
- Open browser op telefoon
- Ga naar: `http://192.168.1.100:5173`
- (vervang met jouw IP)

🎉 Nu werkt de app op je telefoon!

---

## 🏗️ Production Build (Optioneel)

**Wil je de app deployen?**

### Build maken:
```bash
npm run build
```

Dit maakt een `dist/` folder met:
- Geoptimaliseerde HTML, CSS, JS
- Minified code
- Production-ready bestanden

### Test de build:
```bash
npm run preview
```

### Deploy opties:

**1. Netlify (Gratis, Makkelijkste)**
- Ga naar netlify.com
- Sleep `dist/` folder naar de site
- Klaar! Je krijgt een URL

**2. Vercel (Gratis)**
```bash
npm install -g vercel
vercel --prod
```

**3. GitHub Pages (Gratis)**
- Upload `dist/` naar je repo
- Enable GitHub Pages in settings

**4. Eigen Server**
- Upload `dist/` folder naar je webhost
- Zet in de webroot (public_html)

---

## 🎓 Volgende Stappen

### Customize de App

**1. Verander de naam:**
In `src/screens/Dashboard.tsx` regel 120:
```typescript
const userName = 'Ingrid';  // ← Verander dit!
```

**2. Voeg je eigen routes toe:**
In `src/utils/routeData.ts`:
```typescript
export const popularRoutes = [
  { from: 'Jouw Stad', to: 'Andere Stad', frequency: 1 },
  // ...
];
```

**3. Voeg appointment types toe:**
In `src/utils/appointmentMocker.ts`:
```typescript
const APPOINTMENT_TEMPLATES = [
  {
    name: 'Jouw Custom Afspraak',
    type: 'custom',
    defaultAttendees: [],
    // ...
  }
];
```

**4. Verander kleuren:**
In `src/index.css`:
```css
:root {
  --trustworthy-blue: #2D64A8;  /* ← Verander dit! */
  --success-green: #27AE60;
  /* etc. */
}
```

### Leer Meer

**React:**
- https://react.dev/learn

**TypeScript:**
- https://www.typescriptlang.org/docs/

**Vite:**
- https://vite.dev/guide/

**React Router:**
- https://reactrouter.com/

---

## 📞 Hulp Nodig?

### Check First:
1. ✅ Node.js versie 18+? → `node --version`
2. ✅ In juiste folder? → `ls package.json` moet werken
3. ✅ `npm install` succesvol? → Check voor errors
4. ✅ Poort vrij? → Server toont "ready" message
5. ✅ Browser console? → F12 voor error messages

### Debug Commands:
```bash
# Check Node/npm versie
node --version
npm --version

# Check waar je bent
pwd

# Check files
ls -la

# Test npm
npm --version

# Clear cache
npm cache clean --force

# Reinstall everything
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Checklist: Ben ik klaar?

- [ ] Node.js 18+ geïnstalleerd
- [ ] Project ge-extract
- [ ] `npm install` succesvol
- [ ] `npm run dev` werkt
- [ ] Browser toont de app op `localhost:5173`
- [ ] Dashboard is zichtbaar
- [ ] "Hallo Ingrid" verschijnt
- [ ] Kan nieuwe reis toevoegen
- [ ] Kan reis monitoren

**Alles ✅?** Je bent klaar! 🎉

**Nog ❌?** Check Troubleshooting hierboven 👆

---

## 📚 Extra Informatie

### Package Versies
```json
{
  "react": "19.1.1",
  "react-router-dom": "7.1.3",
  "lucide-react": "0.468.0",
  "qrcode": "1.5.5",
  "vite": "7.1.7",
  "typescript": "5.9.3"
}
```

### Browser Support
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS 14+, Android 10+)

### File Sizes
- **Source code**: ~500KB
- **node_modules**: ~200MB
- **Production build**: ~200KB (gzip)

---

**Veel succes met Comuut! 🚂✨**
