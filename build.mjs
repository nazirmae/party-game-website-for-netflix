// Gives the Same Brain site its own title, icon and link preview. Netlify sets SITE_NAME.
import { readFile, writeFile } from "node:fs/promises";
if ((process.env.SITE_NAME ?? "").startsWith("same-brain")) {
  const f = "public/index.html", s = await readFile(f, "utf8");
  await writeFile(f, s.replace("<title>Fiesta Night</title>", "<title>Same Brain · Mismo Cerebro</title>").replace("Party games for 2 to 8 players. One big screen, phones as controllers.", "Think like your friends. A party game for 3 to 8 players with phones as controllers.").replace("🎉", "🧠").replace("#0b4a5c", "#ffd23f"));
}
