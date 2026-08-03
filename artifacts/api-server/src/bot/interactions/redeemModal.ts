import {
  ButtonInteraction,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ModalSubmitInteraction,
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { redeemCode, getUserLatestCode } from "../data/store.js";

export async function handleRedeemButton(interaction: ButtonInteraction): Promise<void> {
  const modal = new ModalBuilder()
    .setCustomId("redeem_modal")
    .setTitle("Redeem Your Code");

  const prefilled = getUserLatestCode(interaction.user.id);

  const codeInput = new TextInputBuilder()
    .setCustomId("redeem_code_input")
    .setLabel("Your code")
    .setStyle(TextInputStyle.Short)
    .setPlaceholder("e.g. A3F9C2B1D4E7")
    .setRequired(true)
    .setMaxLength(20);

  if (prefilled) codeInput.setValue(prefilled);

  modal.addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(codeInput));
  await interaction.showModal(modal);
}

export async function handleRedeemModalSubmit(
  interaction: ModalSubmitInteraction
): Promise<void> {
  const code = interaction.fields.getTextInputValue("redeem_code_input").trim().toUpperCase();
  const guild = interaction.guild;

  if (!guild) {
    await interaction.reply({ content: "❌ This can only be used in a server.", ephemeral: true });
    return;
  }

  const result = redeemCode(code, interaction.user.id);

  if (!result.valid) {
    await interaction.reply({
      content: "❌ Invalid or already used code. Make sure you're using your own code.",
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    // Find a category named "Tickets" (case-insensitive)
    const category = guild.channels.cache.find(
      (c) => c.type === ChannelType.GuildCategory && c.name.toLowerCase() === "tickets"
    );

    // Find all staff roles (any role with moderation-level permissions)
    const staffRoles = guild.roles.cache.filter((role) =>
      role.permissions.has(PermissionFlagsBits.KickMembers) ||
      role.permissions.has(PermissionFlagsBits.BanMembers) ||
      role.permissions.has(PermissionFlagsBits.ManageMessages) ||
      role.permissions.has(PermissionFlagsBits.Administrator)
    );

    const staffOverwrites = staffRoles.map((role) => ({
      id: role.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    }));

    const channel = await guild.channels.create({
      name: `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20)}`,
      type: ChannelType.GuildText,
      parent: category?.id,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        ...staffOverwrites,
      ],
    });

    const productName = result.product!.charAt(0).toUpperCase() + result.product!.slice(1);

    const embed = new EmbedBuilder()
      .setTitle(`🎟️ ${productName} — Code Redeemed!`)
      .setDescription(
        `Welcome <@${interaction.user.id}>!\n\nYour code has been accepted. Staff will deliver your **${productName}** shortly.\n\nWhen you're done, press **Close Ticket** below.`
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
    await interaction.editReply(`✅ Your private channel is ready: <#${channel.id}>`);
  } catch (err) {
    console.error("Failed to create ticket channel:", err);
    await interaction.editReply("❌ Failed to create your ticket channel. Please contact an admin.");
  }
}
