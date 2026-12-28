// Writes the letters. No page code here, so the tests can run it in Node.

/** The day the right to erasure starts (section 12 of the DPDP Act, 2023). */
export const RIGHT_STARTS = '2027-05-13'

/** Days before a reminder is due: one month under the 2011 Rules, 90 days under the DPDP Rules. */
export const waitDays = (sentOn) => (sentOn < RIGHT_STARTS ? 30 : 90)

/** Today's date in India, as YYYY-MM-DD. */
export const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)

export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const showDate = (date, lang = 'en') =>
  new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00Z`))

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()

const en = {
  subject: { delete: 'Delete my account and personal data', marketing: 'Stop using my data for marketing' },
  reminder: 'Reminder: ',
  hello: 'Hello,',
  ask: {
    delete: (c) => `Please delete my ${c} account and the personal data you hold about me. I withdraw my consent to its use.`,
    marketing: (c) =>
      `Please stop using my personal data for marketing by ${c} and its partners. This covers calls, SMS, WhatsApp, email and app messages. I withdraw my consent to this use.`,
  },
  details: 'My details, so that you can find my account:',
  name: 'Name', phone: 'Phone', email: 'Email',
  please: 'Please also:',
  todo: {
    delete: [
      'Tell the companies you shared my data with to delete it too.',
      'If the law makes you keep some data, tell me what you keep, under which law, and until when.',
      'Confirm in writing when the deletion is done.',
    ],
    marketing: ['Tell the companies you shared my data with to stop too.', 'Confirm in writing when this is done.'],
  },
  lawOld:
    'I am withdrawing my consent in writing under Rule 5(7) of the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011. Rule 5(9) asks your Grievance Officer to resolve complaints within one month.',
  lawNew: {
    delete:
      'I am making this request under section 12 (erasure) and withdrawing my consent under section 6(4) of the Digital Personal Data Protection Act, 2023. If it is not resolved, I will use your grievance process under section 13.',
    marketing:
      'I am withdrawing my consent under section 6(4) of the Digital Personal Data Protection Act, 2023. If this is not resolved, I will use your grievance process under section 13.',
  },
  rbi: "RBI's digital lending rules also say that a borrower must have the option to withdraw consent and, if required, have the data deleted.",
  id: 'Please do not ask for my Aadhaar or PAN unless you cannot identify me in any other way.',
  first: (d) => `I first wrote to you on ${d} and my request is still open. Please reply to this email.`,
  bye: 'Thank you,',
}

const hi = {
  subject: { delete: 'मेरा खाता और निजी डेटा हटाएँ', marketing: 'मार्केटिंग के लिए मेरे डेटा का उपयोग बंद करें' },
  reminder: 'याद दिलाने के लिए: ',
  hello: 'नमस्ते,',
  ask: {
    delete: (c) => `कृपया मेरा ${c} खाता और मेरे बारे में रखा गया निजी डेटा हटा दें। मैं इसके उपयोग के लिए दी गई अपनी सहमति वापस लेता/लेती हूँ।`,
    marketing: (c) =>
      `कृपया ${c} और उसके साझेदारों की मार्केटिंग के लिए मेरे निजी डेटा का उपयोग बंद करें। इसमें कॉल, SMS, WhatsApp, ईमेल और ऐप के संदेश शामिल हैं। मैं इस उपयोग के लिए दी गई अपनी सहमति वापस लेता/लेती हूँ।`,
  },
  details: 'मेरा खाता ढूँढने के लिए मेरी जानकारी:',
  name: 'नाम', phone: 'फ़ोन', email: 'ईमेल',
  please: 'कृपया यह भी करें:',
  todo: {
    delete: [
      'जिन कंपनियों को आपने मेरा डेटा दिया है, उनसे भी उसे हटाने के लिए कहें।',
      'अगर कानून के कारण कुछ डेटा रखना ज़रूरी है, तो बताएँ कि क्या रखा जाएगा, किस कानून के तहत और कब तक।',
      'डेटा हट जाने पर लिखित में पुष्टि करें।',
    ],
    marketing: ['जिन कंपनियों को आपने मेरा डेटा दिया है, उनसे भी इसे बंद करने के लिए कहें।', 'काम पूरा होने पर लिखित में पुष्टि करें।'],
  },
  lawOld:
    'मैं Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 के नियम 5(7) के तहत लिखित में अपनी सहमति वापस ले रहा/रही हूँ। नियम 5(9) के अनुसार शिकायत अधिकारी को एक महीने के भीतर शिकायत का समाधान करना होता है।',
  lawNew: {
    delete:
      'यह अनुरोध Digital Personal Data Protection Act, 2023 की धारा 12 (डेटा मिटाना) के तहत है, और मैं धारा 6(4) के तहत अपनी सहमति वापस ले रहा/रही हूँ। समाधान न होने पर मैं धारा 13 के तहत आपकी शिकायत प्रक्रिया का उपयोग करूँगा/करूँगी।',
    marketing:
      'मैं Digital Personal Data Protection Act, 2023 की धारा 6(4) के तहत अपनी सहमति वापस ले रहा/रही हूँ। समाधान न होने पर मैं धारा 13 के तहत आपकी शिकायत प्रक्रिया का उपयोग करूँगा/करूँगी।',
  },
  rbi: 'RBI के डिजिटल लोन नियमों के अनुसार भी ग्राहक के पास सहमति वापस लेने और ज़रूरत होने पर डेटा हटवाने का विकल्प होना चाहिए।',
  id: 'कृपया मेरा आधार या पैन तभी माँगें जब मेरी पहचान किसी और तरीके से न हो सके।',
  first: (d) => `मैंने आपको पहली बार ${d} को लिखा था और मेरा अनुरोध अभी तक पूरा नहीं हुआ है। कृपया इस ईमेल का जवाब दें।`,
  bye: 'धन्यवाद,',
}

const texts = { en, hi }

/**
 * @param {{company: {name: string, category: string}, person: {name: string, phone?: string, email?: string},
 *   kind?: 'delete' | 'marketing', lang?: 'en' | 'hi', today: string, firstSent?: string}} options
 */
export function writeLetter({ company, person, kind = 'delete', lang = 'en', today, firstSent }) {
  const t = texts[lang]
  const name = clean(person.name)
  const details = ['name', 'phone', 'email']
    .filter((key) => clean(person[key]))
    .map((key) => `${t[key]}: ${clean(person[key])}`)
  const law = today < RIGHT_STARTS ? t.lawOld : t.lawNew[kind]
  const parts = [
    t.hello,
    firstSent && t.first(showDate(firstSent, lang)),
    t.ask[kind](company.name),
    [t.details, ...details].join('\n'),
    [t.please, ...t.todo[kind].map((line, i) => `${i + 1}. ${line}`)].join('\n'),
    company.category === 'loans' ? `${law} ${t.rbi}` : law,
    t.id,
    `${t.bye}\n${name}`,
  ]
  return {
    subject: `${firstSent ? t.reminder : ''}${t.subject[kind]} (${company.name})`,
    body: parts.filter(Boolean).join('\n\n'),
  }
}

export const mailtoLink = (to, { subject, body }) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`

export const gmailLink = (to, { subject, body }) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

/**
 * Some mail apps cut long links. Hindi letters are long, so for those the link
 * holds only the address and the subject, and the page copies the letter.
 */
export function mailLink(app, to, letter) {
  const [make, limit] = app === 'gmail' ? [gmailLink, 6000] : [mailtoLink, 2000]
  const href = make(to, letter)
  if (href.length <= limit) return { href, paste: false }
  return { href: make(to, { subject: letter.subject, body: '' }), paste: true }
}
