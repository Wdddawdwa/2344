import { Client, GatewayIntentBits, REST, Routes, EmbedBuilder } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Konfiguration aus Umgebungsvariablen
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const DATA_FILE = path.join(__dirname, 'abmeldungen.json');
const MESSAGE_DATA_FILE = path.join(__dirname, 'list-message.json');

// Client Setup
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
    ]
});

// Daten laden/speichern
function loadAbmeldungen() {
    if (!fs.existsSync(DATA_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Fehler beim Laden der Daten:', error);
        return [];
    }
}

function saveAbmeldungen(abmeldungen) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(abmeldungen, null, 2), 'utf8');
        updateListMessage(); // Automatisch Liste aktualisieren
    } catch (error) {
        console.error('Fehler beim Speichern der Daten:', error);
    }
}

// Nachricht Info speichern/laden
function loadMessageInfo() {
    if (!fs.existsSync(MESSAGE_DATA_FILE)) {
        return null;
    }
    try {
        const data = fs.readFileSync(MESSAGE_DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Fehler beim Laden der Nachricht-Info:', error);
        return null;
    }
}

function saveMessageInfo(channelId, messageId) {
    try {
        fs.writeFileSync(MESSAGE_DATA_FILE, JSON.stringify({ channelId, messageId }, null, 2), 'utf8');
    } catch (error) {
        console.error('Fehler beim Speichern der Nachricht-Info:', error);
    }
}

// Liste-Embed erstellen
function createAbmeldungenEmbed() {
    const abmeldungen = loadAbmeldungen();
    const now = new Date();
    
    const embed = new EmbedBuilder()
        .setColor(0x0099ff)
        .setTitle('📋 Aktuelle Abmeldungen')
        .setTimestamp();
    
    if (abmeldungen.length === 0) {
        embed.setDescription('Aktuell keine Abmeldungen vorhanden.');
    } else {
        abmeldungen.sort((a, b) => new Date(a.bis) - new Date(b.bis));
        
        let beschreibung = `Insgesamt ${abmeldungen.length} Person(en) abgemeldet\n\n`;
        
        abmeldungen.forEach((abmeldung, index) => {
            const von = new Date(abmeldung.von);
            const bis = new Date(abmeldung.bis);
            const zeitraum = `${formatDate(abmeldung.von)} - ${formatDate(abmeldung.bis)}`;
            
            // Prüfen ob aktuell aktiv
            const istAktiv = now >= von && now <= bis;
            const status = istAktiv ? '🔴 **Aktuell abwesend**' : '🟡 **Geplante Abwesenheit**';
            
            beschreibung += `**<@${abmeldung.userId}>**\n${status}\n**Zeitraum:** ${zeitraum}\n**Grund:** ${abmeldung.grund}\n\n`;
        });
        
        embed.setDescription(beschreibung);
    }
    
    return embed;
}

// Liste-Nachricht aktualisieren
async function updateListMessage() {
    const messageInfo = loadMessageInfo();
    if (!messageInfo) return;
    
    try {
        const channel = await client.channels.fetch(messageInfo.channelId);
        if (!channel) return;
        
        const message = await channel.messages.fetch(messageInfo.messageId);
        if (!message) return;
        
        const embed = createAbmeldungenEmbed();
        await message.edit({ embeds: [embed] });
        console.log('✅ Liste automatisch aktualisiert');
    } catch (error) {
        console.error('Fehler beim Aktualisieren der Liste:', error);
    }
}

// Abgelaufene Abmeldungen entfernen
function cleanupAbmeldungen() {
    const abmeldungen = loadAbmeldungen();
    const now = new Date();
    const aktiveAbmeldungen = abmeldungen.filter(abmeldung => {
        const bis = new Date(abmeldung.bis);
        return bis >= now;
    });
    
    if (aktiveAbmeldungen.length !== abmeldungen.length) {
        saveAbmeldungen(aktiveAbmeldungen);
        console.log(`${abmeldungen.length - aktiveAbmeldungen.length} abgelaufene Abmeldung(en) entfernt.`);
    }
}

// Slash Commands registrieren
const commands = [
    {
        name: 'abmelden',
        description: 'Melde dich für einen Zeitraum ab',
        options: [
            {
                name: 'von',
                type: 3, // STRING
                description: 'Startdatum (z.B. 2025-12-01 oder 01.12.2025)',
                required: true
            },
            {
                name: 'bis',
                type: 3, // STRING
                description: 'Enddatum (z.B. 2025-12-15 oder 15.12.2025)',
                required: true
            },
            {
                name: 'grund',
                type: 3, // STRING
                description: 'Grund für die Abmeldung',
                required: true
            }
        ]
    },
    {
        name: 'abmeldungen',
        description: 'Zeigt alle aktuellen Abmeldungen an'
    },
    {
        name: 'abmeldungen-liste',
        description: 'Erstellt eine auto-aktualisierende Liste im aktuellen Kanal'
    },
    {
        name: 'abmeldung-löschen',
        description: 'Lösche deine eigene Abmeldung'
    }
];

async function registerCommands() {
    const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
    
    try {
        console.log('Registriere Slash Commands...');
        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            { body: commands }
        );
        console.log('Slash Commands erfolgreich registriert!');
    } catch (error) {
        console.error('Fehler beim Registrieren der Commands:', error);
    }
}

// Datum Parser (unterstützt verschiedene Formate)
function parseDate(dateString) {
    // Format: YYYY-MM-DD
    let match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
        return new Date(match[1], match[2] - 1, match[3]);
    }
    
    // Format: DD.MM.YYYY
    match = dateString.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (match) {
        return new Date(match[3], match[2] - 1, match[1]);
    }
    
    // Format: DD/MM/YYYY
    match = dateString.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (match) {
        return new Date(match[3], match[2] - 1, match[1]);
    }
    
    return null;
}

function formatDate(date) {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
}

// Bot Events
client.once('ready', () => {
    console.log(`✅ Bot ist online als ${client.user.tag}`);
    
    // Commands registrieren
    registerCommands();
    
    // Cleanup alle 24 Stunden
    setInterval(cleanupAbmeldungen, 24 * 60 * 60 * 1000);
    
    // Initiales Cleanup
    cleanupAbmeldungen();
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    
    const { commandName } = interaction;
    
    if (commandName === 'abmelden') {
        const vonString = interaction.options.getString('von');
        const bisString = interaction.options.getString('bis');
        const grund = interaction.options.getString('grund');
        
        const von = parseDate(vonString);
        const bis = parseDate(bisString);
        
        if (!von || !bis) {
            return interaction.reply({
                content: '❌ Ungültiges Datumsformat! Verwende z.B. `2025-12-01` oder `01.12.2025`',
                ephemeral: true
            });
        }
        
        if (von > bis) {
            return interaction.reply({
                content: '❌ Das Startdatum muss vor dem Enddatum liegen!',
                ephemeral: true
            });
        }
        
        const abmeldungen = loadAbmeldungen();
        
        // Prüfen ob User bereits eine aktive Abmeldung hat
        const existingIndex = abmeldungen.findIndex(a => a.userId === interaction.user.id);
        
        const neueAbmeldung = {
            userId: interaction.user.id,
            userName: interaction.user.username,
            userTag: interaction.user.tag,
            von: von.toISOString(),
            bis: bis.toISOString(),
            grund: grund,
            erstellt: new Date().toISOString()
        };
        
        if (existingIndex !== -1) {
            abmeldungen[existingIndex] = neueAbmeldung;
        } else {
            abmeldungen.push(neueAbmeldung);
        }
        
        saveAbmeldungen(abmeldungen);
        
        const embed = new EmbedBuilder()
            .setColor(0x00ff00)
            .setTitle('✅ Abmeldung erfasst')
            .setDescription(`${interaction.user} ist abgemeldet`)
            .addFields(
                { name: 'Von', value: formatDate(von), inline: true },
                { name: 'Bis', value: formatDate(bis), inline: true },
                { name: 'Grund', value: grund }
            )
            .setTimestamp();
        
        await interaction.reply({ embeds: [embed] });
        
    } else if (commandName === 'abmeldungen') {
        cleanupAbmeldungen();
        
        const abmeldungen = loadAbmeldungen();
        
        if (abmeldungen.length === 0) {
            return interaction.reply('📋 Aktuell keine Abmeldungen vorhanden.');
        }
        
        const embed = createAbmeldungenEmbed();
        await interaction.reply({ embeds: [embed] });
        
    } else if (commandName === 'abmeldungen-liste') {
        cleanupAbmeldungen();
        
        const embed = createAbmeldungenEmbed();
        const message = await interaction.reply({ embeds: [embed], fetchReply: true });
        
        // Speichere die Nachricht-Info für automatische Updates
        saveMessageInfo(message.channelId, message.id);
        
        await interaction.followUp({
            content: '✅ Liste erstellt! Sie wird ab jetzt automatisch aktualisiert.',
            ephemeral: true
        });
        
    } else if (commandName === 'abmeldung-löschen') {
        const abmeldungen = loadAbmeldungen();
        const index = abmeldungen.findIndex(a => a.userId === interaction.user.id);
        
        if (index === -1) {
            return interaction.reply({
                content: '❌ Du hast keine aktive Abmeldung.',
                ephemeral: true
            });
        }
        
        abmeldungen.splice(index, 1);
        saveAbmeldungen(abmeldungen);
        
        await interaction.reply({
            content: '✅ Deine Abmeldung wurde gelöscht.',
            ephemeral: true
        });
    }
});

// Bot starten
client.login(DISCORD_TOKEN);
