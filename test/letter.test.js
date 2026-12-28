import assert from 'node:assert/strict'
import test from 'node:test'
import { addDays, gmailLink, mailLink, mailtoLink, todayInIndia, waitDays, writeLetter } from '../docs/letter.js'

const person = { name: 'Asha Rao', phone: '98765 43210', email: 'asha@example.com' }
const shop = { name: 'Shop & Co', category: 'shopping' }
const letter = (extra) => writeLetter({ company: shop, person, today: '2026-12-28', ...extra })

test('the law in the letter changes on 13 May 2027', () => {
  for (const lang of ['en', 'hi'])
    for (const kind of ['delete', 'marketing']) {
      const before = letter({ lang, kind, today: '2027-05-12' }).body
      const after = letter({ lang, kind, today: '2027-05-13' }).body
      assert.match(before, /Rules, 2011/)
      assert.doesNotMatch(before, /Protection Act/)
      assert.match(after, /Protection Act, 2023/)
      assert.doesNotMatch(after, /2011/)
      assert.equal(/12/.test(after), kind === 'delete')
    }
})

test('the letter has the details that were given and no empty lines for the rest', () => {
  assert.match(letter().body, /Name: Asha Rao\nPhone: 98765 43210\nEmail: asha@example\.com/)
  const { body } = letter({ person: { name: ' Asha\n Rao ', phone: '', email: '  ' } })
  assert.match(body, /Name: Asha Rao\n\n/)
  assert.doesNotMatch(body, /Phone:|Email:|undefined/)
})

test('only lenders get the RBI sentence', () => {
  assert.doesNotMatch(letter().body, /RBI/)
  for (const lang of ['en', 'hi'])
    assert.match(letter({ lang, company: { name: 'Lender', category: 'loans' } }).body, /RBI/)
})

test('a reminder gives the first date', () => {
  const r = letter({ firstSent: '2026-11-20' })
  assert.match(r.subject, /^Reminder: /)
  assert.match(r.body, /20 November 2026/)
})

test('links keep every character', () => {
  const l = letter({ lang: 'hi' })
  const mail = new URL(mailtoLink('a@b.in', l))
  assert.equal(mail.pathname, 'a@b.in')
  assert.equal(mail.searchParams.get('subject'), l.subject)
  assert.equal(mail.searchParams.get('body'), l.body.replace(/\n/g, '\r\n'))
  assert.equal(new URL(gmailLink('a@b.in', l)).searchParams.get('body'), l.body)
})

test('long letters are pasted, short English ones fit in Gmail', () => {
  assert.equal(mailLink('gmail', 'a@b.in', letter()).paste, false)
  const hindi = mailLink('mail', 'a@b.in', letter({ lang: 'hi' }))
  assert.equal(hindi.paste, true)
  assert.ok(hindi.href.length < 2000)
})

test('dates', () => {
  assert.equal(todayInIndia(new Date('2027-05-12T18:29:00Z')), '2027-05-12')
  assert.equal(todayInIndia(new Date('2027-05-12T18:31:00Z')), '2027-05-13')
  assert.equal(addDays('2026-12-28', 30), '2027-01-27')
  assert.equal(waitDays('2027-05-12'), 30)
  assert.equal(waitDays('2027-05-13'), 90)
})
