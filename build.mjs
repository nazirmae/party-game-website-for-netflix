// Gives each single-game site its own title, icon and link preview. Netlify sets SITE_NAME.
import { readFile, writeFile } from "node:fs/promises";
const SITES = {
  "same-brain": ["Same Brain · Mismo Cerebro", "Think like your friends. A party game for 3 to 8 players with phones as controllers.", "🧠", "#ffd23f"],
  "heist-crew": ["Grand Heist · El Gran Robo", "Five places, lots of locks, one crew. Solve the puzzles together. A party game for 2 to 8 players with phones as controllers.", "🦝", "#22b573"],
  "last-one-standing": ["Last One Standing · El Último en Pie", "Quick challenges, three hearts and one hungry shark. A party game for 2 to 8 players with phones as controllers.", "🦈", "#ff8552"],
};
const mine = Object.entries(SITES).find(([k]) => (process.env.SITE_NAME ?? "").startsWith(k))?.[1];
if (mine) {
  const f = "public/index.html", s = await readFile(f, "utf8"), [title, about, icon, color] = mine;
  await writeFile(f, s.replace("Fiesta Night", title).replace("Party games for 2 to 8 players. One big screen, phones as controllers.", about).replace("🎉", icon).replace("#0b4a5c", color)
    .replace("</head>", `<meta property="og:title" content="${title}">\n<meta property="og:description" content="${about}">\n</head>`));
}
