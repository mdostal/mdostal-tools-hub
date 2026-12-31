// The landing page's copy-and-paste prompts (src/lib/prompts.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCOPES, buildPrompt, toolCatalog } from "../src/lib/prompts.ts";

const local = JSON.parse(readFileSync(new URL("../src/content/tools.json", import.meta.url), "utf8"));
const tools = Object.entries(local).filter(([, t]) => !t.hidden).map(([mount, t]) => ({ mount, ...t }));
const siteUrl = "https://tools.example.com";
const catalog = toolCatalog(tools, siteUrl);

test("the catalog has one line per tool, each with its page", () => {
  const lines = catalog.split("\n");
  assert.equal(lines.length, tools.length);
  tools.forEach((t, i) => {
    assert.ok(lines[i].startsWith(`- ${t.label}: `));
    assert.ok(lines[i].includes(`${siteUrl}/t/${t.mount}/`));
  });
});

test("a tool with no public source says so, and text is kept to one line", () => {
  const line = toolCatalog([{ label: "X", mount: "x", description: "Does\n a thing.", repoUrl: "" }], siteUrl);
  assert.equal(line, `- X: Does a thing. (${siteUrl}/t/x/; no public source yet)`);
});

test("a live tool links its app: on this site or off it", () => {
  const at = (liveUrl) => toolCatalog([{ label: "X", mount: "x", tagline: "T", repoUrl: "r", liveUrl }], siteUrl);
  assert.ok(at("/x/").endsWith(`; live app or demo ${siteUrl}/x/)`));
  assert.ok(at("https://shop.example.com").endsWith("; live app or demo https://shop.example.com)"));
});

test("every scope gives a complete, different prompt with nothing unfilled", () => {
  const prompts = SCOPES.map((s) => buildPrompt({ scope: s.id, catalog, siteUrl, focus: ["Portunus", "Heimdall"] }));
  assert.equal(new Set(prompts).size, SCOPES.length);
  for (const p of prompts) {
    assert.ok(p.includes(catalog));
    for (const part of ["Read only.", "Never show or save a secret value", "Confidence (0-100%)", "setup prompt for each tool", "Don't install anything until I pick."]) assert.ok(p.includes(part), part);
    assert.doesNotMatch(p, /undefined|\[object|\$\{/);
  }
});

test("the certain-tools prompt names the tools to focus on", () => {
  assert.match(buildPrompt({ scope: "tools", catalog, siteUrl, focus: ["Portunus", "Heimdall"] }), /in depth: Portunus, Heimdall\./);
});
