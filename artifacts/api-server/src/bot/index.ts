import { Client, GatewayIntentBits, Partials, Events, ButtonInteraction, ModalSubmitInteraction } from "discord.js";
import { logger } from "../lib/logger.js";
import { handleGen } from "./commands/gen.js";
import { handleSetup } from "./commands/setup.js";
import { handleCloseButton } from "./interactions/closeButton.js";
import { handleRedeemButton, handleRedeemModalSubmit } from "./interactions/redeemModal.js";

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
      } else if (command === "setup") {
        await handleSetup(message);
      }
    } catch (err) {
      logger.error({ err, command }, "Error handling command");
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      if (interaction.isButton()) {
        const btn = interaction as ButtonInteraction;
        if (btn.customId === "open_redeem_modal") {
          await handleRedeemButton(btn);
        } else if (btn.customId.startsWith("close_ticket:")) {
          await handleCloseButton(btn);
        }
      } else if (interaction.isModalSubmit()) {
        const modal = interaction as ModalSubmitInteraction;
        if (modal.customId === "redeem_modal") {
          await handleRedeemModalSubmit(modal);
        }
      }
    } catch (err) {
      logger.error({ err }, "Error handling interaction");
    }
  });

  client.login(token).catch((err) => {
    logger.error({ err }, "Failed to login to Discord");
  });
}
