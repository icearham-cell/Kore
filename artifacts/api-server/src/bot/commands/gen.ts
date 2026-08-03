import { Message } from "discord.js";
import { popCode, hasProduct, loadProducts, saveProducts } from "../data/store.js";

export async function handleGen(message: Message, args: string[]): Promise<void> {
  const product = args[0];

  if (!product) {
    await message.reply("Usage: `.gen [product]`");
    return;
  }

  if (!hasProduct(product)) {
    await message.reply(`❌ Product **${product}** not found.`);
    return;
  }

  const code = popCode(product);

  if (!code) {
    await message.reply(`❌ No codes available for **${product}** right now.`);
    return;
  }

  try {
    await message.author.send(
      `🎁 Here is your code for **${product}**:\n\`\`\`${code}\`\`\`\nTo use it, go to the redeem channel and type \`.redeem ${code}\``
    );
    await message.reply(`✅ Your code has been sent to your DMs!`);
  } catch {
    await message.reply(
      `❌ I couldn't DM you. Please enable DMs from server members and try again.`
    );
    // Put the code back so it isn't lost
    const store = loadProducts();
    const key = product.toLowerCase();
    store[key] = [code, ...(store[key] ?? [])];
    saveProducts(store);
  }
}
