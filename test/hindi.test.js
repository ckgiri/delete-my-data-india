import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { categoriesHi, stepsHi, words } from '../docs/text.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const data = JSON.parse(read('../docs/companies.json'))
const all = (text, pattern) => [...text.matchAll(pattern)].map((m) => m[1])

test('both languages have the same words', () => {
  const shape = (o) => Object.entries(o).map(([k, v]) => [k, typeof v === 'object' ? Object.keys(v) : typeof v])
  assert.deepEqual(shape(words.hi), shape(words.en))
})

test('every company type and step has a Hindi text', () => {
  assert.deepEqual(Object.keys(categoriesHi), Object.keys(data.categories))
  for (const c of data.companies) if (c.steps) assert.ok(stepsHi[c.steps], `Add to docs/text.js: ${c.steps}`)
})

test('both pages have the same parts', () => {
  const [en, hi] = [read('../docs/index.html'), read('../docs/hi/index.html')]
  for (const pattern of [/ id="([^"]+)"/g, / for="([^"]+)"/g, /<(\w+)/g])
    assert.deepEqual(all(hi, pattern), all(en, pattern))
})

test('both READMEs have the same links and numbers', () => {
  const [en, hi] = [read('../README.md'), read('../README.hi.md')]
  const links = (text) => all(text, /\]\((https?:[^)]+)\)/g)
  assert.deepEqual(links(hi), links(en))
  assert.equal(all(hi, /^(## )/gm).length, all(en, /^(## )/gm).length)
  const support = data.companies.filter((c) => c.contact === 'support').length
  for (const n of [`सभी ${data.companies.length} कंपनियाँ`, `यहाँ ${data.companies.length} कंपनियाँ`, `${support} कंपनियों`]) assert.ok(hi.includes(n), n)
})
