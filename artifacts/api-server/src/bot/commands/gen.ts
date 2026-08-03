import { Message } from "discord.js";
import { isValidProduct, generateCode } from "../data/store.js";

export async function handleGen(message: Message, args: string[]): Promise<void> {
  const product = args[0]?.toLowerCase();

  if (!product) {
    await message.reply("Usage: `.gen [product]`\nAvailable: `crunchyroll`, `netflix`, `roblox`");
    return;
  }

  if (!isValidProduct(product)) {
    await message.reply(
      `❌ **${product}** is not available.\nAvailable products: \`crunchyroll\`, \`netflix\`, \`roblox\``
    );
    return;
  }

  const code = generateCode(message.author.id, product);

  try {
    await message.author.send(
      `🎁 Here is your code for **${product}**:\n\`\`\`${code}\`\`\`\nGo to the redeem channel, click the **🎟️ Redeem a code** button, and paste your code.\n\n⚠️ This code is tied to your account — only you can redeem it.`
    );
    await message.reply(`✅ Your code has been sent to your DMs!`);
  } catch {
    await message.reply(
      `❌ I couldn't DM you. Please enable DMs from server members and try again.`
    );
  }
}
