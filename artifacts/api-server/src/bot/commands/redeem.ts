import {
  Message,
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} from "discord.js";
import { redeemCode } from "../data/store.js";

export async function handleRedeem(message: Message, args: string[]): Promise<void> {
  const code = args[0];

  if (!code) {
    await message.reply("Usage: `.redeem [code]`");
    return;
  }

  const guild = message.guild;
  if (!guild) {
    await message.reply("❌ This command can only be used in a server.");
    return;
  }

  const success = redeemCode(code, message.author.id);

  if (!success) {
    await message.reply("❌ That code has already been redeemed or is invalid.");
    return;
  }

  try {
    // Create a private channel for this user
    const channel = await guild.channels.create({
      name: `ticket-${message.author.username.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: guild.id, // @everyone — deny view
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: message.author.id, // the user — allow view + send
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
      ],
    });

    const embed = new EmbedBuilder()
      .setTitle("🎟️ Code Redeemed Successfully!")
      .setDescription(
        `Welcome, <@${message.author.id}>!\n\nYour code \`${code}\` has been redeemed. This is your private channel.\n\nWhen you're done, press the **Close** button below to close this ticket.`
      )
      .setColor(0x5865f2)
      .setTimestamp();

    const closeButton = new ButtonBuilder()
      .setCustomId(`close_ticket:${channel.id}`)
      .setLabel("Close Ticket")
      .setStyle(ButtonStyle.Danger)
      .setEmoji("🔒");

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(closeButton);

    await channel.send({ embeds: [embed], components: [row] });
    await message.reply(`✅ Your private channel has been created: <#${channel.id}>`);
  } catch (err) {
    console.error("Failed to create ticket channel:", err);
    await message.reply("❌ Failed to create your ticket channel. Please contact an admin.");
  }
}
