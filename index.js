
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences
  ]
});

const TOKEN = process.env.DISCORD_TOKEN;
const GUILD_ID = process.env.GUILD_ID;
const CHANNEL_ID = process.env.CHANNEL_ID;

const ADMINS = [
  { id: "1555948385372995624", emoji: "👑" },
  { id: "1475843753557233857", emoji: "💎" },
  { id: "1401282601238528114", emoji: "🛡️" },
  { id: "1411275579139031151", emoji: "🔧" },
  { id: "1451330878260121665", emoji: "⭐" }
  { id: "1454175918623817852", emoji: "⭐" }
];

let statusMessage;
let updating = false;

function getStatus(status) {
  const statuses = {
    online: "🟢 Online",
    idle: "🌙 Zaraz wracam",
    dnd: "⛔ Nie przeszkadzać",
    offline: "🔴 Offline"
  };

  return statuses[status] || "🔴 Offline";
}

async function updateStatus() {
  if (updating) return;
  updating = true;

  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const channel = await guild.channels.fetch(CHANNEL_ID);

    const lines = await Promise.all(
      ADMINS.map(async admin => {
        const member = await guild.members.fetch({
          user: admin.id,
          force: true
        }).catch(() => null);

        if (!member) {
          return `${admin.emoji} **Nie znaleziono użytkownika**\n> Nie jest na serwerze`;
        }

        const username = member.displayName;

        const highestRole = member.roles.cache
          .filter(role => role.id !== guild.id)
          .sort((a, b) => b.position - a.position)
          .first();

        const rank = highestRole
          ? highestRole.name
          : "Brak roli";

        const status = member.presence?.status || "offline";

        return `${admin.emoji} **${username}**\n> ${rank} • ${getStatus(status)}`;
      })
    );

    const embed = new EmbedBuilder()
      .setTitle("📡 AKTUALNY STATUS ADMINISTRACJI")
      .setDescription(lines.join("\n\n"))
      .setColor(0x3498db)
      .setFooter({
        text: "RedBull RP • Automatyczna aktualizacja co 30 sekund"
      })
      .setTimestamp();

    if (!statusMessage) {
      const messages = await channel.messages.fetch({
        limit: 50
      });

      statusMessage = messages.find(message =>
        message.author.id === client.user.id &&
        message.embeds[0]?.title ===
          "📡 AKTUALNY STATUS ADMINISTRACJI"
      );
    }

    if (statusMessage) {
      await statusMessage.edit({ embeds: [embed] });
    } else {
      statusMessage = await channel.send({
        embeds: [embed]
      });
    }

  } catch (error) {
    console.error("Błąd aktualizacji:", error);
  } finally {
    updating = false;
  }
}

client.once("ready", async () => {
  console.log(`Bot działa jako ${client.user.tag}`);

  await updateStatus();

  setInterval(updateStatus, 30000);
});

client.on("presenceUpdate", updateStatus);
client.on("guildMemberUpdate", updateStatus);

client.login(TOKEN);
  
