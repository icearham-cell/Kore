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
  const code = args[0]?.toUpperCase();

  if (!code) {
    await message.reply("Usage: `.redeem [code]`");
    return;
  }

  const guild = message.guild;
  if (!guild) {
    await message.reply("❌ This command can only be used in a server.");
    return;
  }

  const result = redeemCode(code, message.author.id);

  if (!result.valid) {
    await message.reply(
      "❌ Invalid or already used code. Make sure you're using your own code."
    );
    return;
  }

  try {
    // Create a private ticket channel for this user
    const channel = await guild.channels.create({
      name: `ticket-${message.author.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20)}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: message.author.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
      ],
    });

    const embed = new EmbedBuilder()
      .setTitle(`🎟️ ${result.product!.charAt(0).toUpperCase() + result.product!.slice(1)} — Code Redeemed!`)
      .setDescription(
        `Welcome <@${message.author.id}>!\n\nYour code has been accepted. Staff will deliver your **${result.product}** shortly.\n\nWhen you're done, press **Close Ticket** below.`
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
    await message.reply(`✅ Your private channel is ready: <#${channel.id}>`);
  } catch (err) {
    console.error("Failed to create ticket channel:", err);
    await message.reply("❌ Failed to create your ticket channel. Please contact an admin.");
  }
}
