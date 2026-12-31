// Writes in index.html how many commits each project has, which is the height of its mountain: node tools/commits.mjs
// The repositories are those that the card links to; if they are two, it is the sum. GitHub runs it once a week: see
// .github/workflows/commits.yml

import { readFile, writeFile } from "node:fs/promises";

const PAGE = new URL("../index.html", import.meta.url);
const CARD = /<article[^>]*\sdata-entry[\s\S]*?<\/article>/g;
const REPO = /github\.com\/([\w.-]+\/[\w.-]+)/g;
const headers = { accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

// One commit for each page: the number of the last page is how many they are
async function count(repo) {
  const answer = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=1`, { headers });
  if (!answer.ok) throw new Error(`${repo}: GitHub answered ${answer.status}`);
  const last = answer.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/);
  return last ? +last[1] : (await answer.json()).length;
}

// If a single answer is missing, it stops here and the page stays as it was
const page = await readFile(PAGE, "utf8");
const reposOf = card => [...new Set(Array.from(card.matchAll(REPO), found => found[1]))];
const repos = [...new Set(page.match(CARD).flatMap(reposOf))];
const commits = new Map(await Promise.all(repos.map(async repo => [repo, await count(repo)])));

const updated = page.replace(CARD, card => {
  const mine = reposOf(card), total = mine.reduce((sum, repo) => sum + commits.get(repo), 0);
  if (!total) return card;
  return card.replace(/data-commits="(\d+)"/, (same, before) => {
    if (+before !== total) console.log(`${mine.join(" + ")}: ${before} → ${total}`);
    return `data-commits="${total}"`;
  });
});
if (updated === page) console.log("Nothing new");
else await writeFile(PAGE, updated);
