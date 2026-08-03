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
    .setTitle("🛒 Redeem Your Code")
    .setDescription(
      "If you have received a code, click the button below to redeem it and get access to your private channel.\n\n**Available products:**\n🍿 Crunchyroll\n🎬 Netflix\n🎮 Roblox"
    )
    .setColor(0x5865f2)
    .setFooter({ text: "Each code is single-use and tied to your account." });

  const redeemButton = new ButtonBuilder()
    .setCustomId("open_redeem_modal")
    .setLabel("Redeem Code")
    .setStyle(ButtonStyle.Primary)
    .setEmoji("🎟️");

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(redeemButton);

  await message.channel.send({ embeds: [embed], components: [row] });
  await message.delete().catch(() => {});
}
