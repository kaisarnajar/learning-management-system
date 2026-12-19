#!/usr/bin/env node
// Submits every URL in the live sitemap to IndexNow once (for example after a
// large content change). Day-to-day edits are pinged by services/indexnow.ts.
// Usage: node scripts/indexnow-submit.mjs [https://darsequranacademy.com]
const KEY = "c485660437c28b74e393e1653db6a988";
const origin = (process.argv[2] ?? "https://darsequranacademy.com").replace(/\/$/, "");

const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (urls.length === 0) throw new Error("No URLs found in the sitemap.");

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(origin).host, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${response.status} for ${urls.length} URLs`);
