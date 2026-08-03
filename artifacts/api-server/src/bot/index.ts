import { Client, GatewayIntentBits, Partials, Events, ButtonInteraction } from "discord.js";
import { logger } from "../lib/logger.js";
import { handleGen } from "./commands/gen.js";
import { handleRedeem } from "./commands/redeem.js";
import { handleCloseButton } from "./interactions/closeButton.js";

const PREFIX = ".";

export function startBot(): void {
  const token = process.env["DISCORD_BOT_TOKEN"];
  if (!token) {
    logger.warn("DISCORD_BOT_TOKEN not set — bot will not start.");
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel],
  });

  client.once(Events.ClientReady, (c) => {
    logger.info({ tag: c.user.tag }, "Discord bot ready");
  });

  client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(PREFIX)) return;

    const [rawCommand, ...args] = message.content.slice(PREFIX.length).trim().split(/\s+/);
    const command = rawCommand?.toLowerCase();

    try {
      if (command === "gen") {
        await handleGen(message, args);
      } else if (command === "redeem") {
        await handleRedeem(message, args);
      }
    } catch (err) {
      logger.error({ err, command }, "Error handling command");
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isButton()) return;
    const btn = interaction as ButtonInteraction;

    try {
      if (btn.customId.startsWith("close_ticket:")) {
        await handleCloseButton(btn);
      }
    } catch (err) {
      logger.error({ err, customId: btn.customId }, "Error handling button interaction");
    }
  });

  client.login(token).catch((err) => {
    logger.error({ err }, "Failed to login to Discord");
  });
}
