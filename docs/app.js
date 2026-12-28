import { RIGHT_STARTS, addDays, mailLink, showDate, todayInIndia, waitDays, writeLetter } from './letter.js'

const $ = (id) => document.getElementById(id)
const KEY = 'delete-my-data-india'
const FIELDS = ['name', 'phone', 'email', 'kind', 'lang']
const CONTACT = { privacy: 'Privacy team', grievance: 'Grievance officer', support: 'Customer support' }
const STATUS = { waiting: 'Waiting for an answer', done: 'They said it is done', refused: 'They said no' }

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
  const words = $('search').value.trim().toLowerCase()
  const type = $('category').value
  const found = companies.filter(
    (c) =>
      (!type || c.category === type) && `${c.name} ${categories[c.category]}`.toLowerCase().includes(words),
  )
  $('count').textContent = found.length
    ? `${found.length} of ${companies.length} companies`
    : 'No company found. You can ask us to add it on GitHub.'
  $('list').replaceChildren(
    ...found.map((c) =>
      make('li', {},
        make('strong', { textContent: c.name }),
        make('small', { textContent: `${categories[c.category]} · ${CONTACT[c.contact]}` }),
        make('small', { textContent: c.email }),
        make('div', { className: 'row' },
          make('button', { type: 'button', textContent: 'Write letter', ariaLabel: `Write letter to ${c.name}`, onclick: () => show(c) }),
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
        ariaLabel: `Answer from ${c.name}`,
        onchange: (e) => { s.status = e.target.value; save(); drawSent() },
      }, ...Object.entries(STATUS).map(([value, textContent]) => make('option', { value, textContent })))
      status.value = s.status
      const item = make('li', {},
        make('strong', { textContent: c.name }),
        make('small', { textContent: `Sent on ${showDate(s.date)}${s.reminded ? `, reminder on ${showDate(s.reminded)}` : ''}` }),
        status,
      )
      if (s.status === 'waiting')
        item.append(make('small', {
          className: due <= today ? 'due' : '',
          textContent: due <= today ? 'Time to send a reminder' : `Send a reminder after ${showDate(due)}`,
        }))
      const row = make('div', { className: 'row' })
      if (s.status !== 'done')
        row.append(make('button', { type: 'button', textContent: 'Write reminder', ariaLabel: `Write reminder to ${c.name}`, onclick: () => show(c, s) }))
      row.append(make('button', {
        type: 'button', textContent: 'Remove', ariaLabel: `Remove ${c.name}`,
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
  $('d-title').textContent = `${sent ? 'Reminder' : 'Letter'} to ${company.name}`
  $('d-steps').hidden = !company.steps
  $('d-steps').textContent = company.steps ? `Quicker way, from their policy. ${company.steps}` : ''
  $('d-to').textContent = company.email
  $('d-missing').hidden = Boolean(p.name.trim() && (p.phone.trim() || p.email.trim()))
  $('d-subject').value = letter.subject
  $('d-body').value = letter.body
  $('d-body').lang = p.lang
  $('d-source').href = company.source
  $('d-checked').textContent = showDate(company.checked)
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
    $('d-status').textContent = ok
      ? 'This letter is too long for a link, so it is copied. Paste it into the email.'
      : 'This letter is too long for a link. Copy the letter above and paste it into the email.'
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
    $('d-status').textContent = 'This browser does not allow saving. Write the date down yourself.'
    drawSent()
    return
  }
  drawSent()
  $('dialog').close()
  $('h-sent').scrollIntoView()
}

function clearAll() {
  if (!confirm('Remove your details and your list of requests from this browser?')) return
  saved = { person: null, sent: [] }
  save()
  $('you').reset()
  $('remember').checked = false
  drawSent()
}

$('law').textContent =
  today < RIGHT_STARTS
    ? 'Today, rules from 2011 let you withdraw your consent in writing, and ask companies to resolve complaints within one month. From 13 May 2027, the Digital Personal Data Protection Act gives you a right to have your data deleted. Until then, some companies may say no. The letters here change by themselves on that day.'
    : 'The Digital Personal Data Protection Act gives you a right to ask a company to delete data you agreed to share. Companies have up to 90 days to answer complaints. After that you can go to the Data Protection Board of India.'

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
  $('d-status').textContent = (await copy()) ? 'Copied.' : 'Press Ctrl+C or Cmd+C to copy.'
})
$('d-sent').addEventListener('click', markSent)
$('clear').addEventListener('click', clearAll)

try {
  const response = await fetch('companies.json')
  if (!response.ok) throw new Error(String(response.status))
  ;({ companies, categories } = await response.json())
  for (const [value, textContent] of Object.entries(categories)) $('category').append(make('option', { value, textContent }))
  drawList()
  drawSent()
} catch {
  $('count').textContent = 'The company list did not load. Please reload the page.'
}
