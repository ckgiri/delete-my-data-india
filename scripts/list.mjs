// Writes COMPANIES.md from docs/companies.json. Run it after changing the data.
import { readFileSync, writeFileSync } from 'node:fs'

export function makeList({ categories, companies }) {
  const out = ['# Company email list', '', `${companies.length} companies. This page is made from [docs/companies.json](docs/companies.json), so make changes there.`, '']
  for (const [key, title] of Object.entries(categories)) {
    out.push(`## ${title}`, '', '| Company | Write to | Found in | Checked |', '|---|---|---|---|')
    for (const c of companies.filter((c) => c.category === key))
      out.push(`| ${c.name.replaceAll('|', '\\|')} | ${c.email} | [Company page](${c.source}) | ${c.checked} |`)
    out.push('')
  }
  return out.join('\n')
}

if (process.argv[1]?.endsWith('list.mjs')) {
  const data = JSON.parse(readFileSync(new URL('../docs/companies.json', import.meta.url), 'utf8'))
  writeFileSync(new URL('../COMPANIES.md', import.meta.url), makeList(data))
}
