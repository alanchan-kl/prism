#!/usr/bin/env node
// Regenerates the auto block in docs/PROJECTS.md by scanning the Workspace for
// project playbooks. Prose outside the AUTO markers is preserved.
//
//   node scripts/reindex.mjs                rewrite docs/PROJECTS.md
//   node scripts/reindex.mjs --check        exit 1 if stale (for CI); writes nothing
//   node scripts/reindex.mjs <workspace>    scan a workspace other than the repo's parent
//
// The workspace defaults to the repo's parent directory, which is correct when prism
// lives alongside the projects it indexes. Pass an explicit path when it doesn't — for
// example when running from a marketplace clone under ~/.claude/plugins/.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = dirname(dirname(fileURLToPath(import.meta.url)));
const argPath = process.argv.slice(2).find((a) => !a.startsWith('--'));
const WORKSPACE = argPath ? resolve(argPath) : dirname(REPO);
const INDEX = join(REPO, 'docs', 'PROJECTS.md');
const BEGIN = '<!-- BEGIN:AUTO -->';
const END = '<!-- END:AUTO -->';

const dirs = (p) => {
  try {
    return readdirSync(p, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => e.name);
  } catch {
    return [];
  }
};

// Frontmatter is simple key: value; description may wrap across indented lines.
function frontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z][\w-]*):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      out[key] = kv[2].trim();
    } else if (key && line.trim()) {
      out[key] += ' ' + line.trim();
    }
  }
  return out;
}

// The description is written for the router and is long. Keep the identifying
// half: drop the "Use whenever…" guidance and the boilerplate tail.
function summarise(desc, limit = 150) {
  let s = (desc || '')
    .replace(/\s*Use whenever[\s\S]*$/i, '')
    .replace(/\s*Loads full project context[\s\S]*$/i, '')
    .replace(/^Playbook for\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.,;]$/, '');
  if (s.length > limit) s = s.slice(0, limit).replace(/[\s,;—-]+\S*$/, '') + '…';
  return s;
}

const lines = (f) => readFileSync(f, 'utf8').split(/\r?\n/).length;

function scan() {
  const found = [];
  for (const project of dirs(WORKSPACE)) {
    if (join(WORKSPACE, project) === REPO) continue; // skip prism itself
    const skillsRoot = join(WORKSPACE, project, '.claude', 'skills');
    if (!existsSync(skillsRoot)) continue;

    for (const skill of dirs(skillsRoot)) {
      const md = join(skillsRoot, skill, 'SKILL.md');
      if (!existsSync(md)) continue;

      const fm = frontmatter(readFileSync(md, 'utf8'));
      const refDir = join(skillsRoot, skill, 'references');
      const refs = existsSync(refDir)
        ? readdirSync(refDir)
            .filter((f) => f.endsWith('.md'))
            .sort()
            .map((f) => ({
              name: f,
              rel: `../../${project}/.claude/skills/${skill}/references/${f}`,
              first: (readFileSync(join(refDir, f), 'utf8')
                .split(/\r?\n/)
                .find((l) => l.startsWith('# ')) || '# ' + f).slice(2).trim(),
            }))
        : [];

      found.push({
        project,
        skill,
        summary: summarise(fm.description),
        rel: `../../${project}/.claude/skills/${skill}/SKILL.md`,
        core: lines(md),
        // Routing lives in AGENTS.md (imported by CLAUDE.md); older projects may only have CLAUDE.md.
        routing: existsSync(join(WORKSPACE, project, 'AGENTS.md'))
          ? `[\`AGENTS.md\`](../../${project}/AGENTS.md)`
          : existsSync(join(WORKSPACE, project, 'CLAUDE.md'))
            ? `[\`CLAUDE.md\`](../../${project}/CLAUDE.md)`
            : '**missing**',
        refs,
      });
    }
  }
  return found.sort((a, b) => a.project.localeCompare(b.project));
}

function render(items) {
  const out = [];
  out.push('| Project | What it is | Playbook | Routing |');
  out.push('|---|---|---|---|');
  for (const i of items) {
    out.push(
      `| [\`${i.project}\`](../../${i.project}) | ${i.summary} | [\`${i.skill}\`](${i.rel}) · ${i.core} lines | ${i.routing} |`
    );
  }

  const withRefs = items.filter((i) => i.refs.length);
  if (withRefs.length) {
    out.push('');
    out.push('### Deep references');
    out.push('');
    out.push('Loaded only when a task needs them, so the core playbook stays small.');
    for (const i of withRefs) {
      out.push('');
      out.push(`**${i.project}**`);
      for (const r of i.refs) out.push(`- [\`${r.name}\`](${r.rel}) — ${r.first}`);
    }
  }

  const noRouting = items.filter((i) => i.routing === '**missing**');
  if (noRouting.length) {
    out.push('');
    out.push(
      `> ⚠️ No routing \`AGENTS.md\` or \`CLAUDE.md\`: ${noRouting.map((i) => '`' + i.project + '`').join(', ')} — ` +
        'these projects will not steer work to the prism personas.'
    );
  }

  out.push('');
  out.push(`_${items.length} project${items.length === 1 ? '' : 's'} indexed. ` +
    'Generated by `scripts/reindex.mjs` — do not edit this block by hand._');
  return out.join('\n');
}

const doc = readFileSync(INDEX, 'utf8');
const b = doc.indexOf(BEGIN);
const e = doc.indexOf(END);
if (b === -1 || e === -1) {
  console.error(`Missing ${BEGIN} / ${END} markers in docs/PROJECTS.md`);
  process.exit(2);
}

const items = scan();

// Finding nothing almost always means the workspace path is wrong, not that every
// project vanished. Writing an empty table would silently destroy a good index.
if (items.length === 0 && !process.argv.includes('--force')) {
  console.error(
    `No project playbooks found under ${WORKSPACE}\n` +
      'Expected <workspace>/<project>/.claude/skills/<name>/SKILL.md\n' +
      'Refusing to write an empty index. Pass a correct workspace path, or --force if ' +
      'this is genuinely right.'
  );
  process.exit(2);
}

const next = doc.slice(0, b + BEGIN.length) + '\n\n' + render(items) + '\n\n' + doc.slice(e);

if (process.argv.includes('--check')) {
  if (next !== doc) {
    console.error('docs/PROJECTS.md is stale — run: node scripts/reindex.mjs');
    process.exit(1);
  }
  console.log('docs/PROJECTS.md is up to date.');
} else if (next === doc) {
  console.log(`docs/PROJECTS.md already up to date (${items.length} projects).`);
} else {
  writeFileSync(INDEX, next);
  console.log(`docs/PROJECTS.md regenerated — ${items.length} projects:`);
  for (const i of items) console.log(`  ${i.project}  (${i.core} lines, ${i.refs.length} refs)`);
}
