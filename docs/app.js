import { RIGHT_STARTS, addDays, mailLink, showDate, todayInIndia, waitDays, writeLetter } from './letter.js'
import { words } from './text.js'

const $ = (id) => document.getElementById(id)
const KEY = 'delete-my-data-india'
const FIELDS = ['name', 'phone', 'email', 'kind', 'lang']
const LANG = document.documentElement.lang === 'hi' ? 'hi' : 'en'
const T = words[LANG]
const day = (date) => showDate(date, LANG)
const typeName = (c) => T.category(c.category, categories[c.category])

const today = todayInIndia()
let companies = []
let categories = {}
let open = null // the company in the dialog
let firstSent = null // set when the letter is a reminder
let saved = load()

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY)) ?? {}
    return { person: data.person ?? null, sent: Array.isArray(data.sent) ? data.sent : [] }
  } catch {
    return { person: null, sent: [] }
  }
}

function save() {
  try {
    if (saved.person || saved.sent.length) localStorage.setItem(KEY, JSON.stringify(saved))
    else localStorage.removeItem(KEY)
    return true
  } catch {
    return false
  }
}

const person = () => Object.fromEntries(FIELDS.map((id) => [id, $(id).value]))

function make(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

function rememberPerson() {
  saved.person = $('remember').checked ? person() : null
  save()
  drawSent()
}

function drawList() {
  const query = $('search').value.trim().toLowerCase()
  const type = $('category').value
  const found = companies.filter(
    (c) =>
      (!type || c.category === type) && `${c.name} ${categories[c.category]} ${typeName(c)}`.toLowerCase().includes(query),
  )
  $('count').textContent = found.length
    ? T.count(found.length, companies.length)
    : T.notFound
  $('list').replaceChildren(
    ...found.map((c) =>
      make('li', {},
        make('strong', { textContent: c.name }),
        make('small', { textContent: `${typeName(c)} · ${T.contact[c.contact]}` }),
        make('small', { textContent: c.email }),
        make('div', { className: 'row' },
          make('button', { type: 'button', textContent: T.write, ariaLabel: T.writeTo(c.name), onclick: () => show(c) }),
        ),
      ),
    ),
  )
}

function drawSent() {
  $('none').hidden = saved.sent.length > 0
  $('clear').hidden = !saved.sent.length && !saved.person
  $('sent').replaceChildren(
    ...saved.sent.flatMap((s) => {
      const c = companies.find((x) => x.id === s.id)
      if (!c) return []
      const last = s.reminded ?? s.date
      const due = addDays(last, waitDays(last))
      const status = make('select', {
        ariaLabel: T.answerFrom(c.name),
        onchange: (e) => { s.status = e.target.value; save(); drawSent() },
      }, ...Object.entries(T.status).map(([value, textContent]) => make('option', { value, textContent })))
      status.value = s.status
      const item = make('li', {},
        make('strong', { textContent: c.name }),
        make('small', { textContent: T.sentOn(day(s.date)) + (s.reminded ? T.remindedOn(day(s.reminded)) : '') }),
        status,
      )
      if (s.status === 'waiting')
        item.append(make('small', {
          className: due <= today ? 'due' : '',
          textContent: due <= today ? T.due : T.dueAfter(day(due)),
        }))
      const row = make('div', { className: 'row' })
      if (s.status !== 'done')
        row.append(make('button', { type: 'button', textContent: T.remind, ariaLabel: T.remindTo(c.name), onclick: () => show(c, s) }))
      row.append(make('button', {
        type: 'button', textContent: T.remove, ariaLabel: T.removeName(c.name),
        onclick: () => { saved.sent = saved.sent.filter((x) => x !== s); save(); drawSent() },
      }))
      item.append(row)
      return [item]
    }),
  )
}

function show(company, sent) {
  open = company
  firstSent = sent?.date ?? null
  const p = person()
  const letter = writeLetter({
    company, person: p, today,
    kind: sent?.kind ?? p.kind,
    lang: p.lang,
    firstSent: firstSent ?? undefined,
  })
  $('d-title').textContent = (sent ? T.reminderTitle : T.letterTitle)(company.name)
  $('d-steps').hidden = !company.steps
  $('d-steps').textContent = company.steps ? T.quicker(T.step(company.steps)) : ''
  $('d-to').textContent = company.email
  $('d-missing').hidden = Boolean(p.name.trim() && (p.phone.trim() || p.email.trim()))
  $('d-subject').value = letter.subject
  $('d-body').value = letter.body
  $('d-body').lang = p.lang
  $('d-source').href = company.source
  $('d-checked').textContent = day(company.checked)
  $('d-status').textContent = ''
  updateLinks()
  $('dialog').showModal()
}

const letterNow = () => ({ subject: $('d-subject').value, body: $('d-body').value })

function updateLinks() {
  $('d-mail').href = mailLink('mail', open.email, letterNow()).href
  $('d-gmail').href = mailLink('gmail', open.email, letterNow()).href
}

async function copy() {
  try {
    await navigator.clipboard.writeText(letterNow().body)
    return true
  } catch {
    $('d-body').select()
    return false
  }
}

function openMail(app) {
  if (!mailLink(app, open.email, letterNow()).paste) return
  copy().then((ok) => {
    $('d-status').textContent = ok ? T.pasted : T.copyByHand
  })
}

function markSent() {
  const old = saved.sent.find((s) => s.id === open.id)
  if (old && firstSent) Object.assign(old, { reminded: today, status: 'waiting' })
  else {
    saved.sent = saved.sent.filter((s) => s !== old)
    saved.sent.unshift({ id: open.id, kind: $('kind').value, date: today, status: 'waiting' })
  }
  if (!save()) {
    $('d-status').textContent = T.noSaving
    drawSent()
    return
  }
  drawSent()
  $('dialog').close()
  $('h-sent').scrollIntoView()
}

function clearAll() {
  if (!confirm(T.confirmClear)) return
  saved = { person: null, sent: [] }
  save()
  $('you').reset()
  $('remember').checked = false
  drawSent()
}

$('law').textContent = today < RIGHT_STARTS ? T.lawBefore : T.lawAfter

if (saved.person) {
  for (const id of FIELDS) if (saved.person[id]) $(id).value = saved.person[id]
  $('remember').checked = true
}
$('you').addEventListener('input', () => $('remember').checked && rememberPerson())
$('you').addEventListener('submit', (e) => e.preventDefault())
$('remember').addEventListener('change', rememberPerson)
$('search').addEventListener('input', drawList)
$('category').addEventListener('change', drawList)
$('d-subject').addEventListener('input', updateLinks)
$('d-body').addEventListener('input', updateLinks)
$('d-mail').addEventListener('click', () => openMail('mail'))
$('d-gmail').addEventListener('click', () => openMail('gmail'))
$('d-copy').addEventListener('click', async () => {
  $('d-status').textContent = (await copy()) ? T.copied : T.pressCopy
})
$('d-sent').addEventListener('click', markSent)
$('clear').addEventListener('click', clearAll)

try {
  const response = await fetch(new URL('companies.json', import.meta.url))
  if (!response.ok) throw new Error(String(response.status))
  ;({ companies, categories } = await response.json())
  for (const [value, textContent] of Object.entries(categories)) $('category').append(make('option', { value, textContent: T.category(value, textContent) }))
  drawList()
  drawSent()
} catch {
  $('count').textContent = T.loadFailed
}
