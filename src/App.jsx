import { useEffect, useState } from 'react'
import { db, OWNER_EMAIL } from './supabase'

// Fill these in with your own profile links; an icon only shows once its link is set.
const INSTAGRAM_URL = ''
const FACEBOOK_URL = ''

const SEMESTERS = ['1st Semester', '2nd Semester', 'Summer']
const PERIODS = ['Midterm', 'Finals']
const CATEGORIES = ['Major Subject', 'General Subject']
const DOC_RE = /^https:\/\/docs\.google\.com\/document\//
const fmt = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

/* ---------------- Public ---------------- */
function Note({ n }) {
  return (
    <article className="note">
      <h4>{n.title}</h4>
      <div className="meta">
        <span className="period">{n.period}</span>
        <time dateTime={n.created_at}>Posted {fmt(n.created_at)}</time>
      </div>
      <p>{n.description}</p>
      <div className="actions">
        <a className="btn primary" href={n.doc_url} target="_blank" rel="noopener noreferrer">
          Open Google Doc
        </a>
        <a
          className="btn ghost"
          href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent('Request access: ' + n.title)}&body=${encodeURIComponent(
            `Hi! I'd like access to "${n.title}".\n\nMy name:\nThe Google account email I use for Google Docs:\n\nThank you!`
          )}`}
        >
          Request access
        </a>
      </div>
    </article>
  )
}

const uniq = (arr) => [...new Set(arr)]

function PublicNotes() {
  const [notes, setNotes] = useState(null)
  const [error, setError] = useState('')
  const [f, setF] = useState({ year: '', sem: '', subject: '', period: '', category: '' })

  useEffect(() => {
    db.from('notes')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError('Notes could not load. Check the Supabase settings and refresh.')
        else setNotes(data)
      })
  }, [])

  if (error) return <div className="msg err">{error}</div>
  if (!notes) return <div className="msg">Loading notes…</div>
  if (!notes.length) return <div className="msg">No notes yet. Check back soon.</div>

  // Years keep the order of their newest note; semesters follow the calendar; subjects are A to Z.
  const years = uniq(notes.map((n) => n.school_year))
  const sems = SEMESTERS.filter((s) => notes.some((n) => n.semester === s))
  const subjects = uniq(notes.map((n) => n.subject)).sort((a, b) => a.localeCompare(b))
  const shown = notes.filter(
    (n) =>
      (!f.year || n.school_year === f.year) &&
      (!f.sem || n.semester === f.sem) &&
      (!f.subject || n.subject === f.subject) &&
      (!f.period || n.period === f.period) &&
      (!f.category || n.category === f.category)
  )
  const pick = (k) => (e) => setF({ ...f, [k]: e.target.value })

  return (
    <>
      <div className="filters">
        <label>
          School year
          <select value={f.year} onChange={pick('year')}>
            <option value="">All years</option>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
        <label>
          Semester
          <select value={f.sem} onChange={pick('sem')}>
            <option value="">All semesters</option>
            {sems.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>
          Subject
          <select value={f.subject} onChange={pick('subject')}>
            <option value="">All subjects</option>
            {subjects.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>
          Subject type
          <select value={f.category} onChange={pick('category')}>
            <option value="">Major and general</option>
            {CATEGORIES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label>
          Exam
          <select value={f.period} onChange={pick('period')}>
            <option value="">Midterm and finals</option>
            {PERIODS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>

      {!shown.length && <div className="msg">No notes match these filters.</div>}

      {years.map((y) => {
        const inYear = shown.filter((n) => n.school_year === y)
        if (!inYear.length) return null
        return (
          <section className="year" key={y}>
            <h2>{y}</h2>
            {SEMESTERS.map((sem) => {
              const inSem = inYear.filter((n) => n.semester === sem)
              if (!inSem.length) return null
              return (
                <div className="sem" key={sem}>
                  <h3>{sem}</h3>
                  {uniq(inSem.map((n) => n.subject))
                    .sort((a, b) => a.localeCompare(b))
                    .map((sub) => (
                      <div className="subject" key={sub}>
                        <h3 className="subj">
                          {sub}
                          <span className="cat">{inSem.find((n) => n.subject === sub).category}</span>
                        </h3>
                        {inSem
                          .filter((n) => n.subject === sub)
                          .sort((a, b) => PERIODS.indexOf(a.period) - PERIODS.indexOf(b.period))
                          .map((n) => <Note n={n} key={n.id} />)}
                      </div>
                    ))}
                </div>
              )
            })}
          </section>
        )
      })}
    </>
  )
}

/* ---------------- How to get access ---------------- */
function AccessSteps() {
  return (
    <section className="access" aria-labelledby="accessTitle">
      <h2 id="accessTitle">How to get access 🌸</h2>
      <p className="lead">Thank you for visiting! 💖 My notes are private Google Docs, so please ask for access first. It only takes a minute.</p>
      <ol>
        <li>Press <strong>Open Google Doc</strong> under the note you'd like to read 📚. Google will show a page that says "You need access".</li>
        <li>Please check the email under "You're signed in as" 📧, and switch accounts if it isn't the one you want to use.</li>
        <li>Keep <strong>Viewer</strong> selected, kindly add your name in the message box 💌, then press <strong>Request access</strong>.</li>
        <li>Please wait for my approval ✨ I'll approve it as soon as I can, and then you can open the same link again to read the note.</li>
        <li>
          Haven't heard back after a while? 🥺 No worries, please email me again! Press <strong>Request access</strong> under the note, or write to <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> with the note's title in the subject, and I'll gladly take another look 🌷
        </li>
      </ol>
    </section>
  )
}

/* ---------------- Tip jar: shows a payment QR, nothing is stored ---------------- */
function TipJar() {
  const [noQr, setNoQr] = useState(false)
  return (
    <section className="tipjar" aria-labelledby="tipTitle">
      <div className="tipjar-text">
        <h2 id="tipTitle">send tips juseyoooo..</h2>
        <p>feel free to give tips!!</p>
      </div>
      <div className="qr">
        {noQr ? (
          <span>QR code coming soon</span>
        ) : (
          <img src="/tip-qr.png" alt="InstaPay QR code for sending tips" onError={() => setNoQr(true)} />
        )}
      </div>
    </section>
  )
}

/* ---------------- Admin ---------------- */
function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const { error } = await db.auth.signInWithPassword({ email: email.trim(), password })
    setMsg(error ? 'Sign in failed. Check your email and password.' : '')
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Owner sign in</h2>
      <label htmlFor="em">Email</label>
      <input id="em" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="pw">Password</label>
      <input id="pw" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="row">
        <button className="btn primary" type="submit">Sign in</button>
        <a className="btn ghost" href="#">Back to notes</a>
      </div>
      <div className="msg err" role="alert">{msg}</div>
    </form>
  )
}

const EMPTY = { title: '', description: '', doc_url: '', published: true, school_year: '', semester: SEMESTERS[0], subject: '', period: PERIODS[0], category: CATEGORIES[0] }

function Manager() {
  const [notes, setNotes] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [msg, setMsg] = useState({ text: '', err: false })

  const say = (text, err = false) => setMsg({ text, err })
  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const load = async () => {
    const { data, error } = await db.from('notes').select('*').order('created_at', { ascending: false })
    if (error) say('Could not load notes: ' + error.message, true)
    else setNotes(data)
  }
  useEffect(() => { load() }, [])

  const reset = () => { setForm(EMPTY); setEditingId(null) }

  const save = async (e) => {
    e.preventDefault()
    const row = {
      title: form.title.trim(),
      description: form.description.trim(),
      doc_url: form.doc_url.trim(),
      published: form.published,
      school_year: form.school_year.trim(),
      semester: form.semester,
      subject: form.subject.trim(),
      period: form.period,
      category: form.category,
    }
    if (!DOC_RE.test(row.doc_url)) {
      say('Use a Google Doc link that starts with https://docs.google.com/document/', true)
      return
    }
    const { error } = editingId
      ? await db.from('notes').update(row).eq('id', editingId)
      : await db.from('notes').insert(row)
    if (error) { say('Save failed: ' + error.message, true); return }
    say(editingId ? 'Changes saved.' : 'Note published.')
    setEditingId(null)
    setForm({ ...EMPTY, school_year: row.school_year, semester: row.semester, subject: row.subject, period: row.period, category: row.category })
    load()
  }

  const edit = (n) => {
    setEditingId(n.id)
    setForm({ title: n.title, description: n.description, doc_url: n.doc_url, published: n.published, school_year: n.school_year, semester: n.semester, subject: n.subject, period: n.period, category: n.category })
    window.scrollTo({ top: 0 })
  }

  const remove = async (n) => {
    if (!window.confirm(`Delete "${n.title}"? This cannot be undone.`)) return
    const { error } = await db.from('notes').delete().eq('id', n.id)
    if (error) { say('Delete failed: ' + error.message, true); return }
    say('Note deleted.')
    if (editingId === n.id) reset()
    load()
  }

  return (
    <>
      <form className="card" onSubmit={save}>
        <h2>{editingId ? 'Edit note' : 'Add a note'}</h2>
        <label htmlFor="y">School year</label>
        <input id="y" type="text" list="years" maxLength={60} placeholder="e.g. 2026-2027 or 3rd Year" required value={form.school_year} onChange={set('school_year')} />
        <datalist id="years">{uniq(notes.map((n) => n.school_year)).map((y) => <option key={y} value={y} />)}</datalist>
        <label htmlFor="sm">Semester</label>
        <select id="sm" value={form.semester} onChange={set('semester')}>
          {SEMESTERS.map((x) => <option key={x}>{x}</option>)}
        </select>
        <label htmlFor="ct">Subject type</label>
        <select id="ct" value={form.category} onChange={set('category')}>
          {CATEGORIES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <label htmlFor="sb">Subject</label>
        <input id="sb" type="text" list="subjects" maxLength={100} placeholder="e.g. IT315 Distributed Database" required value={form.subject} onChange={set('subject')} />
        <datalist id="subjects">{uniq(notes.map((n) => n.subject)).map((x) => <option key={x} value={x} />)}</datalist>
        <label htmlFor="pr">Exam</label>
        <select id="pr" value={form.period} onChange={set('period')}>
          {PERIODS.map((x) => <option key={x}>{x}</option>)}
        </select>
        <label htmlFor="t">Title</label>
        <input id="t" type="text" maxLength={200} required value={form.title} onChange={set('title')} />
        <label htmlFor="d">Description</label>
        <textarea id="d" maxLength={1000} required value={form.description} onChange={set('description')} />
        <label htmlFor="u">Google Doc link</label>
        <input id="u" type="url" placeholder="https://docs.google.com/document/d/…" required value={form.doc_url} onChange={set('doc_url')} />
        <label className="check">
          <input type="checkbox" checked={form.published} onChange={set('published')} /> Show on the public site
        </label>
        <div className="row">
          <button className="btn primary" type="submit">{editingId ? 'Save changes' : 'Publish note'}</button>
          {editingId && <button className="btn ghost" type="button" onClick={reset}>Cancel edit</button>}
          <button className="btn ghost" type="button" onClick={() => db.auth.signOut()}>Sign out</button>
          <a className="btn ghost" href="#">View site</a>
        </div>
        <div className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.text}</div>
      </form>

      {notes.map((n) => (
        <div className="admin-item" key={n.id}>
          <div>
            <strong>{n.title}</strong>
            <span className={'tag' + (n.published ? '' : ' draft')}>{n.published ? 'Live' : 'Hidden'}</span>
            <div className="where">{n.school_year}, {n.semester}, {n.subject} ({n.category}), {n.period}</div>
          </div>
          <div className="actions">
            <button className="btn ghost small" onClick={() => edit(n)}>Edit</button>
            <button className="btn ghost small" onClick={() => remove(n)}>Delete</button>
          </div>
        </div>
      ))}
    </>
  )
}

function Admin() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="msg">Loading…</div>
  return session ? <Manager /> : <Login />
}

/* ---------------- Footer: about me ---------------- */
function AboutFooter() {
  const [noPhoto, setNoPhoto] = useState(false)
  return (
    <footer className="about">
      <div className="about-inner">
        <div className="about-text">
          <hr />
          <p className="role">🌸 ✨ University Student ✨ 🌸</p>
          <h2>missy_monmon</h2>
          <hr />
          <p className="bio">📚 I write notes as both a hobby and a little passion project 💌</p>
          <p className="bio">
            📧 Email: <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
          </p>
          <p className="connect">🌈 Connect with me:</p>
          <div className="social">
            {INSTAGRAM_URL && (
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
            )}
            {FACEBOOK_URL && (
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3z" />
                </svg>
              </a>
            )}
          </div>
          <hr />
        </div>
        {!noPhoto && <img className="about-photo" src="/profile.jpg" alt="" onError={() => setNoPhoto(true)} />}
      </div>
    </footer>
  )
}

/* ---------------- Shell ---------------- */
export default function App() {
  const isAdmin = useHash() === '#admin'

  useEffect(() => {
    document.title = isAdmin ? 'Owner · Missy_MonMon Archives' : 'Missy_MonMon Archives'
  }, [isAdmin])

  return (
    <>
      <header>
        <h1>Missy_MonMon Archives</h1>
        <p>Small notes, kept in Google Docs. Ask and I'll share the key.</p>
      </header>
      <main>
        {isAdmin ? (
          <Admin />
        ) : (
          <>
            <PublicNotes />
            <AccessSteps />
            <TipJar />
          </>
        )}
      </main>
      <AboutFooter />
    </>
  )
}