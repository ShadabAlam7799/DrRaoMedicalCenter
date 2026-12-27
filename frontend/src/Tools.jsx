import React, { useEffect, useState } from 'react'
import { Download, Sparkles, Bot, Check, FlaskConical } from 'lucide-react'
import {
  Btn,
  Title,
  Filters,
  when,
  api,
  Banner,
  Select,
  Field,
  Result,
  Empty,
  Spin,
  Status,
  short,
  price,
  colors,
} from './ui'

function Bars({ values, title, money = false }) {
  const high = Math.max(...Object.values(values), 1)
  return (
    <div className="panel p-5">
      <h2 className="mb-5">{title}</h2>
      {Object.entries(values)
        .sort((a, b) => b[1] - a[1])
        .map(([label, value], i) => (
          <div key={label} className="my-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span>{label}</span>
              <b>{money ? price(value) : value}</b>
            </div>
            <div className="h-1.5 rounded bg-slate-100">
              <div
                className="h-full rounded"
                style={{
                  width: (value / high) * 100 + '%',
                  background: Object.values(colors)[i % 3],
                }}
              />
            </div>
          </div>
        ))}
      {!Object.keys(values).length && <Empty />}
    </div>
  )
}
export function Reports({ role }) {
  const [days, setDays] = useState(7),
    [brand, setBrand] = useState(''),
    [data, set] = useState(null),
    [err, error] = useState('')
  const [spend, budget] = useState(25000)
  const url = 'report?days=' + days + '&brand=' + brand + '&role=' + role
  useEffect(() => {
    let live = true
    const load = () =>
      api(url)
        .then((d) => {
          if (live) {
            set(d)
            error('')
          }
        })
        .catch((e) => live && error(e.message))
    load()
    const timer = setInterval(load, 12000)
    return () => {
      live = false
      clearInterval(timer)
    }
  }, [url])
  const v = data?.parts.Outcomes
  return (
    <>
      <Title name="Reports" desc="Outcomes by enquiry creation date · Bengaluru time">
        <Filters {...{ brand, setBrand, days, setDays }} />
      </Title>
      {err && <Banner warn>{err}</Banner>}
      {data ? (
        <div className="space-y-5">
          <div className="panel p-5">
            <div className="flex gap-2 flex-wrap items-center justify-between mb-5">
              <div>
                <h2>{days === 7 ? 'Weekly' : 'Management'} report</h2>
                <p className="hint">
                  {data.period} · {data.brand}
                </p>
              </div>
              <div className="flex gap-2">
                {['pdf', 'xlsx'].map((f) => (
                  <a className="btn" key={f} href={'/api/' + url + '&fmt=' + f}>
                    <Download size={16} />
                    {f.toUpperCase()}
                  </a>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {Object.entries(v).map(([k, n]) => (
                <div key={k} className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-slate-500 text-xs">{k}</p>
                  <strong className="text-xl block mt-1">{n.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {['Channel', 'Market', 'Origin', 'Revenue by delivering brand (INR)'].map((k) => (
              <Bars key={k} values={data.parts[k]} title={k} money={k.startsWith('Revenue')} />
            ))}
          </div>
          <section className="panel p-6">
            <h2>Campaign cost simulator</h2>
            <p className="hint mt-2">
              Try a spend for this cohort. This estimate is temporary and excluded from exports.
            </p>
            <div className="grid sm:grid-cols-3 mt-5 gap-4">
              <Field label="Sample expenditure (INR)">
                <input
                  type="number"
                  min="0"
                  value={spend}
                  onChange={(e) => budget(Math.max(0, +e.target.value))}
                />
              </Field>
              {[
                [
                  'Cost per qualified lead',
                  v['Qualified consultations']
                    ? price(Math.round(spend / v['Qualified consultations']))
                    : '—',
                ],
                ['Revenue less spend', price(v['Simulated revenue (INR)'] - spend)],
              ].map(([k, n]) => (
                <div key={k}>
                  <p className="hint">{k}</p>
                  <h2 className="mt-2">{n}</h2>
                </div>
              ))}
            </div>
          </section>
          <section className="panel p-6">
            <h2>Search visibility · sample data</h2>
            <p className="hint my-3">
              Illustrative monthly results with fictional competitors. No live search connection.
              These examples stay fixed when you change report filters.
            </p>
            <div className="scroll-table">
              <table>
                <thead>
                  <tr>
                    {['Market', 'Search phrase', 'Sample rank', 'Comparison site'].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Dubai', 'international consultation Bengaluru', '8', 'Example Clinic A'],
                    ['Riyadh', 'التعاون البحثي في الهند', '14', 'Example Institute B'],
                    ['Doha', 'India biotech partnerships', '11', 'Example Network C'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      {row.map((s) => (
                        <td key={s}>{s}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <Spin />
      )}
    </>
  )
}
export function Studio({ role, cfg }) {
  const [items, set] = useState([]),
    [brand, choose] = useState('dr-rao'),
    [lang, language] = useState('English'),
    [topic, pick] = useState('Consultation requests'),
    [busy, wait] = useState(false),
    [msg, say] = useState('')
  const load = () =>
    api('drafts')
      .then(set)
      .catch((e) => say(e.message))
  useEffect(() => {
    load()
  }, [])
  async function run(path, data) {
    wait(true)
    say('')
    try {
      const r = await api(path, data)
      say(r.error || '')
      await load()
    } catch (e) {
      say(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <Title name="Content studio" desc="Prepare English or Arabic posts for staff review." />
      <div className="space-y-5">
        <Banner>
          Administrative drafts only. Approval and scheduling are simulated. No content is
          published.
        </Banner>
        {role !== 'management' && (
          <div className="panel p-5">
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Brand">
                <Select label="Brand" value={brand} onChange={choose} options={short} />
              </Field>
              <Field label="Topic">
                <Select
                  label="Topic"
                  value={topic}
                  onChange={pick}
                  options={['Consultation requests', 'Research enquiries', 'Business partnerships']}
                />
              </Field>
              <Field label="Language">
                <Select
                  label="Language"
                  value={lang}
                  onChange={language}
                  options={['English', 'Arabic']}
                />
              </Field>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <Btn
                icon={Sparkles}
                kind="primary"
                disabled={busy}
                onClick={() => run('assist', { text: topic, lang, brand, mode: 'content' })}
              >
                {busy ? 'Working…' : 'Generate draft'}
              </Btn>
              <p className="hint">{cfg.llm.configured ? cfg.llm.provider : 'Offline templates'}</p>
            </div>
          </div>
        )}
        {msg && <Banner warn>{msg}</Banner>}
        {!items.length && <Empty text="Generated posts will appear here." />}
        {items.map((d) => (
          <article className="panel p-6 space-y-4" key={d.id}>
            <div className="flex justify-between gap-3">
              <div>
                <h2>{short[d.brand]}</h2>
                <p className="hint mt-1">
                  {d.lang} · {d.via} · {when(d.at)} IST
                </p>
              </div>
              <div>
                <Status value={d.state} />
              </div>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed" dir="auto">
              {d.text}
            </p>
            {d.scheduled && <p>Simulated slot · {when(d.scheduled)} IST</p>}
            {role === 'admin' && (
              <div className="flex gap-2">
                {(d.state === 'Draft'
                  ? ['Approved', 'Rejected']
                  : d.state === 'Approved'
                    ? ['Scheduled']
                    : []
                ).map((s, i) => (
                  <Btn
                    key={s}
                    kind={i ? '' : 'primary'}
                    disabled={busy}
                    onClick={() => run('drafts/' + d.id + '/' + s, {})}
                  >
                    {
                      {
                        Approved: 'Approve draft',
                        Rejected: 'Reject',
                        Scheduled: 'Schedule for tomorrow',
                      }[s]
                    }
                  </Btn>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  )
}
export function Assistant({ cfg }) {
  const [result, show] = useState(null),
    [busy, wait] = useState(false),
    [err, error] = useState('')
  async function test() {
    wait(true)
    try {
      show(await api('assist', { mode: 'test' }))
    } catch (e) {
      error(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <Title name="AI connection" desc="Check the server configuration and test your provider." />
      <div className="max-w-3xl space-y-5">
        <div className="panel p-6 space-y-5">
          <div className="flex items-center gap-3">
            <span className="site-symbol bg-teal-50 text-teal-700">
              <Bot size={27} />
            </span>
            <div>
              <h2 className="capitalize">{cfg.llm.provider}</h2>
              <p className="hint">{cfg.llm.model || 'No model selected'}</p>
            </div>
          </div>
          <Banner>
            {cfg.llm.configured
              ? 'Configured. A test sends a short connection check to your provider. Usage charges may apply.'
              : 'Offline mode. The demo uses local routing rules, FAQ replies and content templates.'}
          </Banner>
          <Btn kind="primary" icon={FlaskConical} disabled={busy} onClick={test}>
            {busy ? 'Testing…' : 'Test connection'}
          </Btn>
          {err && <Banner warn>{err}</Banner>}
          <Result data={result} />
        </div>
        <section className="panel p-6 space-y-4 leading-relaxed">
          <h2>Switch providers in WSL</h2>
          <p>
            Set the provider, key and model in your local <code>.env</code>. The README includes
            presets for DeepSeek, OpenAI, Anthropic, compatible endpoints and local servers.
          </p>
          <code className="block bg-slate-100 rounded p-3">
            docker compose up -d --force-recreate app
          </code>
          <p>
            Reload this page afterwards. Keys stay on the server. For a fully offline rehearsal, set{' '}
            <code>LLM_PROVIDER=offline</code>.
          </p>
          <p>
            Only the visitor question, a message you explicitly classify, or the selected draft
            topic, language and brand go to the configured model. Use fictional details. Staff
            decide all actions.
          </p>
        </section>
      </div>
    </>
  )
}
