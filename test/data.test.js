import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { makeList } from '../scripts/list.mjs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const data = JSON.parse(read('../docs/companies.json'))
const allowed = ['id', 'name', 'category', 'email', 'contact', 'source', 'checked', 'steps']

test('every company is complete and correct', () => {
  for (const c of data.companies) {
    assert.deepEqual(Object.keys(c).filter((k) => !allowed.includes(k)), [], c.name)
    assert.match(c.id, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(c.name)
    assert.ok(data.categories[c.category], `${c.name}: unknown category`)
    assert.match(c.email, /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/, c.name)
    assert.ok(['privacy', 'grievance', 'support'].includes(c.contact), c.name)
    assert.equal(new URL(c.source).protocol, 'https:', c.name)
    assert.match(c.checked, /^20\d\d-\d\d-\d\d$/)
    assert.ok(!Number.isNaN(Date.parse(c.checked)), c.name)
  }
})

test('ids and names appear once', () => {
  for (const key of ['id', 'name'])
    assert.equal(new Set(data.companies.map((c) => c[key].toLowerCase())).size, data.companies.length)
})

test('COMPANIES.md matches the data (run "npm run list")', () => {
  assert.equal(read('../COMPANIES.md').replace(/\r\n/g, '\n'), makeList(data))
})

test('the README gives the right numbers', () => {
  const readme = read('../README.md')
  const support = data.companies.filter((c) => c.contact === 'support').length
  assert.match(readme, new RegExp(`See all ${data.companies.length} companies`))
  assert.match(readme, new RegExp(`There are ${data.companies.length},`))
  assert.match(readme, new RegExp(`For ${support} companies`))
})
