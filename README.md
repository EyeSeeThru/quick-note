# Quick Note CLI

Fast markdown note capture with YAML front matter.

## Usage

```bash
# Add a note
node quick-note.js add "Note content here"

# With title and tags
node quick-note.js add "Content" --title="My Title" --tags=work,idea

# List recent notes
node quick-note.js recent
```

## Setup

```bash
npm install
```

## Configuration

Set your vault path:
```bash
export VAULT_PATH="/path/to/your/vault"
```

Default: `~/Documents/Vault/Notes`
