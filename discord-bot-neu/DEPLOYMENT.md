# 🚀 Deployment auf Render.com

## Schritt-für-Schritt Anleitung

### 1. GitHub Repository erstellen

```powershell
# Git initialisieren (falls noch nicht geschehen)
git init

# Alle Dateien hinzufügen
git add .

# Commit erstellen
git commit -m "Discord Abmeldungs-Bot bereit für Deployment"

# GitHub Repository erstellen (gehe zu github.com/new)
# Dann verbinden:
git remote add origin https://github.com/DEIN-USERNAME/discord-bot-neu.git
git branch -M main
git push -u origin main
```

### 2. Auf Render.com deployen

1. **Gehe zu [Render.com](https://render.com)** und melde dich an (mit GitHub)

2. **Klicke auf "New +"** → **"Web Service"**

3. **Verbinde dein GitHub Repository:**
   - Wähle dein Repository `discord-bot-neu`
   - Klicke auf "Connect"

4. **Konfiguration:**
   - **Name:** `discord-abmeldung-bot` (oder ein anderer Name)
   - **Region:** Frankfurt (Europe West) - am nächsten zu Deutschland
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`

5. **Umgebungsvariablen hinzufügen:**
   
   Scrolle zu **"Environment Variables"** und füge deine echten Werte hinzu:
   
   ```
   DISCORD_TOKEN = dein_bot_token_hier
   CLIENT_ID = deine_client_id_hier
   GUILD_ID = deine_guild_id_hier
   ```
   
   **So findest du die Werte:**
   - `DISCORD_TOKEN`: Discord Developer Portal → Bot → Token
   - `CLIENT_ID`: Discord Developer Portal → General Information → Application ID
   - `GUILD_ID`: Discord Server → Rechtsklick → Server-ID kopieren

6. **Deploy starten:**
   - Klicke auf **"Create Web Service"**
   - Render installiert automatisch die Dependencies und startet den Bot!

### 3. Bot Status überprüfen

Nach 2-3 Minuten solltest du in den Logs sehen:
```
✅ Bot ist online als Langzeitabmeldungsbot#8334
Slash Commands erfolgreich registriert!
```

### 4. Wichtig: Persistent Disk (Optional aber empfohlen)

Render löscht Dateien bei jedem Neustart. Für persistente Abmeldungen:

1. In Render Dashboard → Dein Service → **"Disks"**
2. **"Add Disk"** klicken
3. **Name:** `data`
4. **Mount Path:** `/opt/render/project/src`
5. **Size:** 1 GB (Free)

Alternativ: Die Daten bleiben in der temporären Disk für die Laufzeit des Containers erhalten.

### 5. Automatische Updates

Jedes Mal wenn du zu GitHub pushst, deployed Render automatisch neu:

```powershell
git add .
git commit -m "Update Bot"
git push
```

### Troubleshooting

**Bot geht offline:**
- Prüfe Logs in Render Dashboard
- Prüfe ob alle Environment Variables gesetzt sind
- Free Plan schläft nach 15 Min Inaktivität (Bot bleibt aber online)

**Commands nicht verfügbar:**
- Warte 1 Stunde (Discord Cache)
- Prüfe GUILD_ID

**Persistent Storage Warnung:**
Ohne Persistent Disk gehen Abmeldungen bei Neustart verloren. Für Produktion empfehle ich später eine richtige Datenbank (PostgreSQL auf Render ist kostenlos!).

## Kosten

- **Free Plan:** 750 Stunden/Monat (reicht für 24/7 Betrieb!)
- Nach 15 Min ohne Aktivität "schläft" der Service, wacht aber bei Discord Events sofort auf
- Für 24/7 ohne Sleep: Upgrade auf Starter Plan ($7/Monat)

## Alternative: Background Worker

Wenn du nicht möchtest, dass der Service schläft, ändere in Render:
- **Type:** Background Worker statt Web Service
- Dann schläft der Service nie!
