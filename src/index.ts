#!/usr/bin/env node

// Keep this in sync with "engines.node" in package.json.
// This file must stay dependency-free and use only old, plain syntax,
// so it can run (and print a helpful message) on outdated Node versions.
const MIN_NODE_VERSION = "20.17.0";

function isVersionAtLeast(current: string, minimum: string): boolean {
  const cur = current.split(".").map(Number);
  const min = minimum.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((cur[i] ?? 0) > (min[i] ?? 0)) return true;
    if ((cur[i] ?? 0) < (min[i] ?? 0)) return false;
  }
  return true;
}

const currentVersion = process.versions.node;

if (!isVersionAtLeast(currentVersion, MIN_NODE_VERSION)) {
  console.error(
    `\nBackloom requires Node.js ${MIN_NODE_VERSION} or newer.\n` +
      `You are running Node.js ${currentVersion}.\n\n` +
      `Please upgrade: https://nodejs.org/\n`
  );
  process.exit(1);
}

await import("./cli.js");
