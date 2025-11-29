# Discord Abmeldungs-Bot 🤖

Ein Discord Bot für Langzeitabmeldungen mit automatischer Verwaltung und Bereinigung.

## Features ✨

- `/abmelden` - Melde dich für einen Zeitraum ab (mit User-Markierung, Grund, Zeitraum)
- `/abmeldungen` - Zeigt alle aktuellen Abmeldungen in einer übersichtlichen Liste
- `/abmeldung-löschen` - Lösche deine eigene Abmeldung
- Automatische Bereinigung abgelaufener Abmeldungen (alle 24h)
- Speicherung in JSON-Datei
- Unterstützt verschiedene Datumsformate

## Installation 🚀

### 1. Repository klonen und Dependencies installieren

```bash
cd discord-bot-neu
npm install
```

### 2. Discord Bot erstellen

1. Gehe zu [Discord Developer Portal](https://discord.com/developers/applications)
2. Klicke auf "New Application"
3. Gehe zu "Bot" → "Add Bot"
4. Aktiviere unter "Privileged Gateway Intents":
   - SERVER MEMBERS INTENT
   - MESSAGE CONTENT INTENT
5. Kopiere den Bot Token

### 3. Bot einladen

Erstelle eine Einladungs-URL mit folgenden Berechtigungen:
- Scope: `bot` + `applications.commands`
- Bot Permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`

URL Format:
```
https://discord.com/api/oauth2/authorize?client_id=DEINE_CLIENT_ID&permissions=274877908992&scope=bot%20applications.commands
```

### 4. Konfiguration

Erstelle eine `.env` Datei (oder trage die Werte direkt in `index.js` ein):

```env
DISCORD_TOKEN=dein_bot_token_hier
CLIENT_ID=deine_application_id_hier
GUILD_ID=deine_server_id_hier
```

**IDs finden:**
- `DISCORD_TOKEN`: Vom Developer Portal (Bot Sektion)
- `CLIENT_ID`: Vom Developer Portal (General Information → Application ID)
- `GUILD_ID`: Discord Server → Rechtsklick auf Server → "Server-ID kopieren" (Developer Mode muss aktiviert sein)

### 5. Bot starten

```bash
npm start
```

## Verwendung 📝

### Abmelden

```
/abmelden von:01.12.2025 bis:15.12.2025 grund:Urlaub
```

**Unterstützte Datumsformate:**
- `2025-12-01` (YYYY-MM-DD)
- `01.12.2025` (DD.MM.YYYY)
- `01/12/2025` (DD/MM/YYYY)

### Abmeldungen anzeigen

```
/abmeldungen
```

Zeigt eine übersichtliche Liste aller aktuellen Abmeldungen mit:
- User-Markierung
- Zeitraum (Von - Bis)
- Grund

### Eigene Abmeldung löschen

```
/abmeldung-löschen
```

## Deployment auf Render.com 🌐

### 1. Repository auf GitHub pushen

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/dein-username/discord-bot-neu.git
git push -u origin main
```

### 2. Auf Render deployen

1. Gehe zu [Render.com](https://render.com)
2. Klicke auf "New +" → "Web Service"
3. Verbinde dein GitHub Repository
4. Einstellungen:
   - **Name:** discord-abmeldung-bot
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

### 3. Umgebungsvariablen hinzufügen

Im Render Dashboard unter "Environment":

```
DISCORD_TOKEN=dein_bot_token
CLIENT_ID=deine_client_id
GUILD_ID=deine_guild_id
```

### 4. Deploy

Klicke auf "Create Web Service" - Render wird automatisch deployen!

## Datenstruktur 📦

Abmeldungen werden in `abmeldungen.json` gespeichert:

```json
[
  {
    "userId": "123456789",
    "userName": "MaxMustermann",
    "userTag": "MaxMustermann#1234",
    "von": "2025-12-01T00:00:00.000Z",
    "bis": "2025-12-15T00:00:00.000Z",
    "grund": "Urlaub",
    "erstellt": "2025-11-29T12:00:00.000Z"
  }
]
```

## Technische Details 🔧

- **Discord.js**: v14
- **Node.js**: v18+ empfohlen
- **Speicherung**: JSON-Datei (persistent)
- **Cleanup**: Automatisch alle 24 Stunden
- **Commands**: Slash Commands (Guild-spezifisch)

## Troubleshooting 🔍

**Commands erscheinen nicht:**
- Warte bis zu 1 Stunde (Discord Cache)
- Prüfe ob GUILD_ID korrekt ist
- Bot neustarten

**Bot geht offline:**
- Prüfe Token in .env
- Prüfe Intents im Developer Portal
- Logs checken

**Datenverlust:**
- Stelle sicher dass `abmeldungen.json` nicht in .gitignore ist (für Render)
- Für Render: Verwende Persistent Disk oder externe Datenbank

## Lizenz 📄

ISC
