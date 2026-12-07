#!/usr/bin/env node
// Compiles plugins/prism/ (the single source of truth) into an Antigravity-native
// plugin directory (default: ~/.gemini/config/plugins/prism/).
//
//   node scripts/sync-antigravity.mjs                  sync to ~/.gemini/config/plugins/prism
//   node scripts/sync-antigravity.mjs --check          exit 1 if out of sync; writes nothing
//   node scripts/sync-antigravity.mjs --out <dir>      write/check against a custom directory
//                                                      (must be empty or earlier prism output)
//   node scripts/sync-antigravity.mjs --install-hook   install local .git/hooks/post-commit
//
// Zero external dependencies — Node built-ins only, matching scripts/reindex.mjs.

import {
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  mkdirSync,
  rmSync,
  chmodSync,
} from 'node:fs';
import { join, dirname, resolve, relative, basename } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const REPO = dirname(dirname(fileURLToPath(import.meta.url)));
const SRC_ROOT = join(REPO, 'plugins', 'prism');
const DEFAULT_OUT = join(homedir(), '.gemini', 'config', 'plugins', 'prism');
// Written into every output dir. The sync mirrors its output dir exactly (deleting files
// it did not generate), so it only does that in a dir carrying this marker.
const MARKER = '.prism-generated';

const ALL_TOOLS = [
  'read_file',
  'edit_file',
  'write_file',
  'run_command',
  'manage_task',
  'search_web',
];

const CLAUDE_TOOL_MAP = {
  Read: ['read_file'],
  Grep: ['read_file'],
  Glob: ['read_file'],
  Edit: ['edit_file'],
  MultiEdit: ['edit_file'],
  Write: ['write_file'],
  Bash: ['run_command', 'manage_task'],
  WebSearch: ['search_web'],
  WebFetch: ['search_web'],
};

function parseArgs(argv) {
  let check = false;
  let installHook = false;
  let outDir = DEFAULT_OUT;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') check = true;
    else if (a === '--install-hook') installHook = true;
    else if (a === '--out' && argv[i + 1]) outDir = resolve(argv[++i]);
    else if (a.startsWith('--out=')) outDir = resolve(a.slice('--out='.length));
  }
  return { check, installHook, outDir };
}

// Parse simple YAML frontmatter supporting scalar values, wrapped lines, and
// bulleted lists (sufficient for Claude Code agent, skill, and command files).
function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: md };

  const data = {};
  let key = null;
  for (const rawLine of m[1].split(/\r?\n/)) {
    const listMatch = rawLine.match(/^\s+-\s+(.*)$/);
    if (listMatch && key) {
      if (!Array.isArray(data[key])) data[key] = [];
      data[key].push(listMatch[1].trim());
      continue;
    }
    const kv = rawLine.match(/^([a-zA-Z][\w-]*):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      const val = kv[2].trim();
      data[key] = val === '' ? [] : val;
    } else if (key && rawLine.trim()) {
      if (typeof data[key] === 'string') {
        data[key] = (data[key] + ' ' + rawLine.trim()).trim();
      }
    }
  }
  return { data, body: m[2] };
}

function yamlString(str) {
  return JSON.stringify(String(str ?? '').replace(/\s+/g, ' ').trim());
}

function splitCsv(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((s) => s.trim()).filter(Boolean);
  return String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function mapTools(toolsVal, disallowedVal) {
  const granted = splitCsv(toolsVal);
  const denied = new Set(splitCsv(disallowedVal));

  let mapped;
  if (granted.length === 0) {
    mapped = new Set(ALL_TOOLS);
  } else {
    mapped = new Set();
    for (const t of granted) {
      for (const nativeTool of CLAUDE_TOOL_MAP[t] ?? []) {
        mapped.add(nativeTool);
      }
    }
  }

  for (const d of denied) {
    for (const nativeTool of CLAUDE_TOOL_MAP[d] ?? []) {
      mapped.delete(nativeTool);
    }
  }

  return ALL_TOOLS.filter((t) => mapped.has(t));
}

function collectFiles(dir, baseDir = dir, out = new Map()) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, baseDir, out);
    } else if (entry.isFile()) {
      const rel = relative(baseDir, full).replace(/\\/g, '/');
      out.set(rel, readFileSync(full));
    }
  }
  return out;
}

function buildManifest() {
  const srcPath = join(SRC_ROOT, '.claude-plugin', 'plugin.json');
  const src = JSON.parse(readFileSync(srcPath, 'utf8'));

  const manifest = {
    name: src.name || 'prism',
    displayName: src.displayName || 'Prism',
    version: src.version || '0.0.0',
    description: src.description || '',
  };

  if (typeof src.author === 'string') {
    manifest.author = src.author;
  } else if (src.author && typeof src.author === 'object' && src.author.name) {
    manifest.author =
      src.author.url && String(src.author.url).startsWith('https://')
        ? { name: src.author.name, url: src.author.url }
        : src.author.name;
  }

  if (src.homepage && String(src.homepage).startsWith('https://')) {
    manifest.homepage = src.homepage;
  }
  if (src.repository) {
    manifest.repository = src.repository;
  }

  return JSON.stringify(manifest, null, 2) + '\n';
}

function buildAgents(files) {
  const agentsDir = join(SRC_ROOT, 'agents');
  if (!existsSync(agentsDir)) return;

  for (const entry of readdirSync(agentsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const raw = readFileSync(join(agentsDir, entry.name), 'utf8');
    const { data, body } = parseFrontmatter(raw);

    const name =
      typeof data.name === 'string' && data.name
        ? data.name
        : basename(entry.name, '.md');
    const description =
      typeof data.description === 'string' ? data.description : '';
    const tools = mapTools(data.tools, data.disallowedTools);

    const preloaded = Array.isArray(data.skills)
      ? data.skills.map((s) => s.replace(/^prism:/, '').trim()).filter(Boolean)
      : [];
    const missingRefs = preloaded.filter((s) => !body.includes(s));
    const skillNote =
      missingRefs.length > 0
        ? `Consult these prism skills before proceeding: ${missingRefs.map((s) => `\`${s}\``).join(', ')}.\n\n`
        : '';

    const normalizedBody = body.replace(/^\r?\n+/, '').replace(/\r\n/g, '\n');
    const out = [
      '---',
      `name: ${name}`,
      `description: ${yamlString(description)}`,
      'subagent: true',
      'mainAgent: false',
      `tools: [${tools.join(', ')}]`,
      '---',
      '',
      skillNote + normalizedBody,
    ].join('\n');

    files.set(`agents/${entry.name}`, Buffer.from(out, 'utf8'));
  }
}

function buildSkills(files) {
  const skillsDir = join(SRC_ROOT, 'skills');
  if (!existsSync(skillsDir)) return;

  const rawSkills = collectFiles(skillsDir);
  for (const [rel, buf] of rawSkills) {
    files.set(`skills/${rel}`, buf);
  }
}

function buildCommandsAsSkills(files) {
  const cmdsDir = join(SRC_ROOT, 'commands');
  if (!existsSync(cmdsDir)) return;

  for (const entry of readdirSync(cmdsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const cmdName = basename(entry.name, '.md');
    const skillName = `prism-${cmdName}`;
    const raw = readFileSync(join(cmdsDir, entry.name), 'utf8');
    const { data, body } = parseFrontmatter(raw);

    const description =
      typeof data.description === 'string' && data.description
        ? data.description
        : `Run the prism ${cmdName} workflow.`;

    const convertedBody = body
      .replace(/^\r?\n+/, '')
      .replace(/\r\n/g, '\n')
      .replace(/\$ARGUMENTS/g, "what the user asked for (the brief, path, or URL)")
      .replace(/\$1\b/g, 'the target path or argument');

    const out = [
      '---',
      `name: ${skillName}`,
      `description: ${yamlString(description)}`,
      '---',
      '',
      convertedBody,
    ].join('\n');

    files.set(`skills/${skillName}/SKILL.md`, Buffer.from(out, 'utf8'));
  }
}

function buildGuardrailRule(files) {
  const repoPosix = REPO.replace(/\\/g, '/');
  const content = [
    '# prism — Single Source of Truth',
    '',
    'This Antigravity `prism` plugin is **generated output**. Never edit files directly under `~/.gemini/config/plugins/prism/`.',
    '',
    `- **Source repo:** \`${repoPosix}/plugins/prism/\``,
    `- **Refresh Antigravity after editing:** run \`node "${repoPosix}/scripts/sync-antigravity.mjs"\``,
    '- **Refresh Claude Code after editing:** run `/plugin marketplace update prism` inside Claude Code',
    '',
    'When asked to create or edit any `prism` skill, persona, or command, always write to the source repo above and run the sync script so both Antigravity and Claude Code stay in sync.',
    '',
    'Project-specific playbooks stay in each project repo at `<project>/.claude/skills/<project>/SKILL.md` (loaded directly via `<project>/.agents/skills.json`), and project routing lives in `<project>/AGENTS.md` (imported by `<project>/CLAUDE.md`).',
    '',
  ].join('\n');

  files.set('rules/AGENTS.md', Buffer.from(content, 'utf8'));
}

function buildDesiredTree() {
  const files = new Map();
  files.set('plugin.json', Buffer.from(buildManifest(), 'utf8'));
  buildSkills(files);
  buildCommandsAsSkills(files);
  buildAgents(files);
  buildGuardrailRule(files);
  files.set(
    MARKER,
    Buffer.from(
      'Generated by prism/scripts/sync-antigravity.mjs. Every file in this directory is\n' +
        'overwritten or deleted on sync. Do not keep anything else here.\n',
      'utf8'
    )
  );
  return files;
}

function diffTrees(desired, actual) {
  const added = [];
  const changed = [];
  const removed = [];

  for (const [rel, buf] of desired) {
    if (!actual.has(rel)) added.push(rel);
    else if (!buf.equals(actual.get(rel))) changed.push(rel);
  }
  for (const rel of actual.keys()) {
    if (!desired.has(rel)) removed.push(rel);
  }
  return { added, changed, removed };
}

function pruneEmptyDirs(dir, rootDir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      pruneEmptyDirs(join(dir, entry.name), rootDir);
    }
  }
  if (dir !== rootDir && readdirSync(dir).length === 0) {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Refuse to mirror into a dir that holds files we did not generate — a wrong --out
// (e.g. ~/.gemini/config or a project root) would otherwise delete everything in it.
// Pre-marker prism output (plugin.json named "prism") is adopted once, then marked.
function assertSafeOutDir(outDir) {
  if (!existsSync(outDir) || readdirSync(outDir).length === 0) return;
  if (existsSync(join(outDir, MARKER))) return;
  try {
    const manifest = JSON.parse(readFileSync(join(outDir, 'plugin.json'), 'utf8'));
    if (manifest.name === 'prism') return;
  } catch {
    // no readable prism manifest — fall through to refusal
  }
  console.error(
    `Refusing to sync into ${outDir}: it is not empty and was not created by this script\n` +
      `(no ${MARKER} marker). Syncing mirrors the folder exactly and would delete its other\n` +
      'files. Point --out at an empty folder or a previous prism output folder.'
  );
  process.exit(2);
}

function syncToDisk(desired, outDir) {
  assertSafeOutDir(outDir);
  mkdirSync(outDir, { recursive: true });
  const actual = collectFiles(outDir);
  const { added, changed, removed } = diffTrees(desired, actual);

  for (const rel of removed) {
    rmSync(join(outDir, rel), { force: true });
  }
  for (const rel of [...added, ...changed]) {
    const dest = join(outDir, rel);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, desired.get(rel));
  }
  pruneEmptyDirs(outDir, outDir);

  return { added, changed, removed };
}

function installPostCommitHook() {
  const hooksDir = join(REPO, '.git', 'hooks');
  if (!existsSync(hooksDir)) {
    console.error(`Cannot install hook: ${hooksDir} does not exist.`);
    process.exit(1);
  }
  const hookPath = join(hooksDir, 'post-commit');
  const script = [
    '#!/bin/sh',
    '# Auto-sync prism to Antigravity after every commit (local hook).',
    'node "$(git rev-parse --show-toplevel)/scripts/sync-antigravity.mjs"',
    '',
  ].join('\n');
  writeFileSync(hookPath, script, 'utf8');
  try {
    chmodSync(hookPath, 0o755);
  } catch {
    // Windows filesystems ignore POSIX mode bits.
  }
  console.log(`Installed post-commit hook at ${hookPath}`);
}

const { check, installHook, outDir } = parseArgs(process.argv.slice(2));

if (installHook) {
  installPostCommitHook();
  process.exit(0);
}

const desired = buildDesiredTree();

if (check) {
  const actual = collectFiles(outDir);
  const { added, changed, removed } = diffTrees(desired, actual);
  if (added.length || changed.length || removed.length) {
    console.error(`Antigravity prism plugin at ${outDir} is out of sync:`);
    for (const f of added) console.error(`  + ${f}`);
    for (const f of changed) console.error(`  ~ ${f}`);
    for (const f of removed) console.error(`  - ${f}`);
    console.error('Run `node scripts/sync-antigravity.mjs` to update.');
    process.exit(1);
  }
  console.log(`Antigravity prism plugin is up to date (${desired.size} files at ${outDir}).`);
  process.exit(0);
}

const { added, changed, removed } = syncToDisk(desired, outDir);
const totalChanges = added.length + changed.length + removed.length;
if (totalChanges === 0) {
  console.log(`Antigravity prism plugin already up to date (${desired.size} files at ${outDir}).`);
} else {
  console.log(
    `Synced prism -> ${outDir} (${desired.size} files: +${added.length} ~${changed.length} -${removed.length}).`
  );
}
