/**
 * Shared discovery for SKILL.md and .tmpl files.
 * Scans root + one level of subdirs, skipping node_modules/.git/dist.
 */

import * as fs from 'fs';
import * as path from 'path';

const SKIP = new Set(['node_modules', '.git', 'dist']);

export type Language = 'en' | 'zh-CN';

function subdirs(root: string): string[] {
  return fs.readdirSync(root, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.') && !SKIP.has(d.name))
    .map(d => d.name);
}

export function discoverTemplates(root: string, lang: Language = 'en'): Array<{ tmpl: string; output: string }> {
  const dirs = ['', ...subdirs(root)];
  const results: Array<{ tmpl: string; output: string }> = [];
  for (const dir of dirs) {
    // Try language-specific template first
    let candidate: string;
    if (lang === 'en') {
      // Default: use the standard .tmpl
      candidate = dir ? `${dir}/SKILL.md.tmpl` : 'SKILL.md.tmpl';
    } else {
      // For other languages: try *.{lang}.tmpl first, fall back to .tmpl
      const langCandidate = dir ? `${dir}/SKILL.md.${lang}.tmpl` : `SKILL.md.${lang}.tmpl`;
      if (fs.existsSync(path.join(root, langCandidate))) {
        candidate = langCandidate;
      } else {
        // Fall back to default English template
        candidate = dir ? `${dir}/SKILL.md.tmpl` : 'SKILL.md.tmpl';
      }
    }
    if (fs.existsSync(path.join(root, candidate))) {
      // Output always goes to SKILL.md (user selects one language at a time)
      // First remove .tmpl suffix, then remove language suffix if any
      // Example: "SKILL.md.zh-CN.tmpl" → "SKILL.md.zh-CN" → "SKILL.md"
      let output = candidate.replace(/\.tmpl$/, '');
      output = output.replace(/\.zh-CN$/, '');
      results.push({ tmpl: candidate, output });
    }
  }
  return results;
}

export function discoverSkillFiles(root: string): string[] {
  const dirs = ['', ...subdirs(root)];
  const results: string[] = [];
  for (const dir of dirs) {
    const rel = dir ? `${dir}/SKILL.md` : 'SKILL.md';
    if (fs.existsSync(path.join(root, rel))) {
      results.push(rel);
    }
  }
  return results;
}
