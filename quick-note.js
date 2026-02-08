#!/usr/bin/env node
/**
 * Quick Note CLI - Fast markdown note capture
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Configurable via environment
const VAULT = process.env.VAULT_PATH || 
  path.join(process.env.HOME || '/home', 'Documents/Vault/Notes');

function generateId() {
  return crypto.randomBytes(4).toString('hex');
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 50);
}

function dateStr() {
  return new Date().toISOString().split('T')[0];
}

function makeYaml(title, tags) {
  return `---
id: ${generateId()}
title: ${title}
created: ${new Date().toISOString()}
tags: [${tags.map(t => `"${t}"`).join(', ')}]
---

# ${title}

`;
}

function addNote(content, opts = {}) {
  let title = opts.title || '';
  let body = content;
  
  if (!title && content.includes('\n')) {
    const first = content.split('\n')[0];
    if (first.length < 80) {
      title = first.replace(/^#+\s*/, '').trim();
      body = content;
    } else {
      title = content.slice(0, 50).replace(/\n/g, ' ') + '...';
    }
  } else if (!title) {
    title = content.slice(0, 50).replace(/\n/g, ' ');
  }
  
  const file = `${dateStr()}-${slugify(title)}.md`;
  const filePath = path.join(VAULT, file);
  
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, makeYaml(title, opts.tags || []) + body);
  
  return { file, filePath, title };
}

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === 'add' || !cmd) {
  let content = args[1] || '';
  
  if (args[1] === '--stdin') {
    process.stdin.setEncoding('utf8');
    let data = '';
    process.stdin.on('data', d => data += d);
    await new Promise(r => process.stdin.on('end', r));
    content = data;
  }
  
  if (!content) {
    console.log(`
Quick Note CLI

Usage:
  echo "note" | node quick-note.js add --stdin
  node quick-note.js add "note content"
  node quick-note.js add "content" --tags work,idea

Options:
  --title "Title"  Set title
  --tags t1,t2     Add tags
`);
    process.exit(0);
  }
  
  const opts = { tags: [] };
  args.forEach(a => {
    if (a.startsWith('--tags=')) opts.tags = a.replace('--tags=', '').split(',');
    if (a.startsWith('--title=')) opts.title = a.replace('--title=', '');
  });
  
  const result = addNote(content, opts);
  console.log(`\nCreated: ${result.file}\n`);

} else if (cmd === 'recent') {
  if (!fs.existsSync(VAULT)) {
    console.log('Vault not found. Set VAULT_PATH environment variable.');
    process.exit(1);
  }
  
  const files = fs.readdirSync(VAULT).filter(f => f.endsWith('.md'))
    .sort().reverse().slice(0, 10);
  
  console.log('\nRecent Notes:\n');
  files.forEach(f => console.log(`  ${f}`));
  console.log();
}
