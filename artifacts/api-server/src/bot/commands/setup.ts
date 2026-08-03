import {
  Message,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} from "discord.js";

export async function handleSetup(message: Message): Promise<void> {
  if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) {
    await message.reply("❌ Only admins can use this command.");
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle("Redeem a code")
    .setDescription(
      "Please click on the button below to redeem your code and get access to your private channel."
    )
    .setColor(0x5865f2)
    .setFooter({ text: `${message.guild?.name ?? "Server"} | Codes are single-use and tied to your account.` });

  const redeemButton = new ButtonBuilder()
    .setCustomId("open_redeem_modal")
    .setLabel("Redeem a code")
    .setStyle(ButtonStyle.Secondary)
    .setEmoji("🎟️");

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(redeemButton);

  await message.channel.send({ embeds: [embed], components: [row] });
  await message.delete().catch(() => {});
}
