import { ButtonInteraction, EmbedBuilder } from "discord.js";

export async function handleCloseButton(interaction: ButtonInteraction): Promise<void> {
  const channelId = interaction.customId.split(":")[1];

  if (interaction.channelId !== channelId) {
    await interaction.reply({ content: "❌ Invalid button.", ephemeral: true });
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle("🔒 Closing Ticket")
    .setDescription("This channel will be deleted in **3 seconds**...")
    .setColor(0xed4245);

  await interaction.update({ embeds: [embed], components: [] });

  setTimeout(async () => {
    try {
      await interaction.channel?.delete();
    } catch {
      // Channel may already be gone
    }
  }, 3000);
}
