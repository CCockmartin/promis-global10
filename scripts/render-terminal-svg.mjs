// Renders text from stdin as a terminal-style SVG, so the README image is
// the real output of `npm run demo`, regenerated with `npm run demo:svg`.
// Usage: node scripts/render-terminal-svg.mjs "title" < output.txt > docs/demo.svg
import { readFileSync } from "node:fs";

const title = process.argv[2] ?? "terminal";
const lines = readFileSync(0, "utf8").replace(/\x1b\[[0-9;]*m/g, "").trimEnd().split("\n");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const lineH = 20, padX = 20, top = 52;
const width = Math.max(640, Math.max(...lines.map((l) => l.length)) * 8.4 + padX * 2);
const height = top + lines.length * lineH + 20;

const text = lines
  .map((l, i) => `<text x="${padX}" y="${top + i * lineH}" xml:space="preserve">${esc(l)}</text>`)
  .join("\n  ");

process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" rx="10" fill="#1e1f24"/>
  <circle cx="22" cy="20" r="6" fill="#ff5f57"/><circle cx="42" cy="20" r="6" fill="#febc2e"/><circle cx="62" cy="20" r="6" fill="#28c840"/>
  <text x="${width / 2}" y="24" text-anchor="middle" fill="#9a9ca5" font-family="ui-monospace,Menlo,monospace" font-size="12">${esc(title)}</text>
  <g fill="#e6e6e6" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="14">
  ${text}
  </g>
</svg>
`);
