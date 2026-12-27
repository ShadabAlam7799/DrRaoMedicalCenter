import React, { useEffect, useRef } from 'react'
import {
  ChevronDown,
  X,
  Info,
  LoaderCircle,
  Check,
  Building2,
  CalendarDays,
  ChevronRight,
} from 'lucide-react'

export const day = 86400,
  now = () => Math.floor(Date.now() / 1000)
export const istDay = (t) => Math.floor((t + 19800) / day)
export const localInput = (t) => new Date((t + 19800) * 1000).toISOString().slice(0, 16)
export const unix = (s) => Date.parse(s + ':00+05:30') / 1000
export const when = (
  t,
  opt = { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' },
) => (t ? new Date(t * 1000).toLocaleString('en-IN', { ...opt, timeZone: 'Asia/Kolkata' }) : '—')
export const price = (n) => '₹' + n.toLocaleString('en-IN')
export const short = {
  'dr-rao': 'Dr Rao Medical Center',
  bscf: 'Bangalore Stem Cell Foundation',
  celldna: 'CellDNA India',
}
export const colors = { 'dr-rao': '#0aa497', bscf: '#7980e8', celldna: '#efa54a' }
export const flags = {
  UAE: '🇦🇪',
  'Saudi Arabia': '🇸🇦',
  Kuwait: '🇰🇼',
  Oman: '🇴🇲',
  Bahrain: '🇧🇭',
  Qatar: '🇶🇦',
}
export const roles = {
  admin: 'Administrator',
  management: 'Management',
  marketing: 'Marketing',
  ...short,
}
export const groups = Object.keys(short)
export const statuses = [
  'New',
  'Contacted',
  'Qualified',
  'Booked',
  'Attended',
  'Converted',
  'Closed',
]
export const ranges = { 7: 'Last 7 days', 14: 'Last 14 days', 30: 'Last 30 days' }
export const isTeam = (role) => groups.includes(role)
export const initials = (s) =>
  s
    .split(' ')
    .slice(0, 2)
    .map((a) => a[0])
    .join('')
    .toUpperCase()
export function ago(t) {
  const min = Math.floor((now() - t) / 60)
  return min < 1
    ? 'Just now'
    : min < 60
      ? min + ' min ago'
      : min < 1440
        ? Math.floor(min / 60) + ' hr ago'
        : when(t, { day: 'numeric', month: 'short' })
}
export async function api(path, data, role = sessionStorage.getItem('role') || 'admin') {
  const r = await fetch('/api/' + path, {
    headers: { 'X-Demo-Role': role, 'Content-Type': 'application/json' },
    ...(data ? { method: 'POST', body: JSON.stringify(data) } : {}),
  })
  const obj = await r.json()
  if (!r.ok)
    throw Error(Array.isArray(obj.detail) ? obj.detail[0].msg : obj.detail || 'Request failed')
  return obj
}
export function Logo() {
  return (
    <span className="brand-logo">
      <svg viewBox="0 0 36 36" width="33" height="33" fill="none" aria-hidden="true">
        {[0, 90, 180, 270].map((d, i) => (
          <path
            key={d}
            transform={'rotate(' + d + ' 18 18)'}
            fill={['#5cdec8', '#2abcae', '#78e5d5', '#2ccbbb'][i]}
            d="M18.9 1.5h2.4A3.7 3.7 0 0 1 25 5.2V11h5.8a3.7 3.7 0 0 1 3.7 3.7v2.4H24a5.1 5.1 0 0 1-5.1-5.1Z"
          />
        ))}
      </svg>
      PROFS
    </span>
  )
}
export function Btn({ icon: Icon, children, className = '', kind = '', ...props }) {
  return (
    <button type="button" className={'btn ' + kind + ' ' + className} {...props}>
      {Icon && <Icon size={16} strokeWidth={2} />}
      {children}
    </button>
  )
}
export function Select({ options, icon: Icon, label, value, onChange, className = '', ...props }) {
  return (
    <div className={'select ' + className}>
      {Icon && <Icon size={16} />}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      >
        {(Array.isArray(options) ? options.map((x) => [x, x]) : Object.entries(options)).map(
          ([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ),
        )}
      </select>
      <ChevronDown size={14} />
    </div>
  )
}
export function Filters({ brand, setBrand, days, setDays }) {
  return (
    <>
      {setBrand && (
        <Select
          icon={Building2}
          label="Origin brand"
          className="brands"
          options={{ '': 'All brands', ...short }}
          value={brand}
          onChange={setBrand}
        />
      )}
      {setDays && (
        <Select
          label="Date range"
          icon={CalendarDays}
          options={ranges}
          value={days}
          onChange={(v) => setDays(+v)}
        />
      )}
    </>
  )
}
export function Field({ label, children, wide = false }) {
  return (
    <label className={wide ? 'field col-span-full' : 'field'}>
      <span>{label}</span>
      {children}
    </label>
  )
}
export function Banner({ children, warn, good }) {
  return (
    <div role="status" className={'banner ' + (warn ? 'warn' : good ? 'ok' : '')}>
      {good ? <Check size={16} /> : <Info size={16} />}
      <div>{children}</div>
    </div>
  )
}
export function Spin() {
  return (
    <div className="flex items-center justify-center p-10 text-slate-400">
      <LoaderCircle className="animate-spin" size={23} />
    </div>
  )
}
export function Modal({ title, close, children, drawer = false }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={drawer ? 'drawer' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-frame">
        <div className="modal-title">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close} className="icon">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Status({ value }) {
  return (
    <span className={'status ' + value.replaceAll(' ', '')}>
      <i />
      {value}
    </span>
  )
}
export function Avatar({ name }) {
  return <span className={'avatar a' + (name.charCodeAt(0) % 5)}>{initials(name)}</span>
}
export function Title({ name, desc, children }) {
  return (
    <div className="page-title">
      <div>
        <h1>{name}</h1>
        {desc && <p>{desc}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
    </div>
  )
}
export function Empty({ text = 'No matching enquiries' }) {
  return <div className="text-center text-slate-500 py-12 px-3">{text}</div>
}
export function Result({ data }) {
  return (
    data && (
      <Banner warn={!!data.error}>
        <strong>{data.via}</strong>
        {data.error ? ' · ' + data.error + ' · local fallback' : ''}
        <p className="mt-1" dir="auto">
          {data.output}
        </p>
      </Banner>
    )
  )
}
export function LeadTable({ rows, open, page = 'overview' }) {
  const fields = {
    overview: ['Origin brand', 'Country', 'Enquiry type', 'Status', 'Received'],
    crm: ['Origin brand', 'Country', 'Owner', 'Status', 'Received'],
    referrals: ['Origin brand', 'Receiving brand', 'Permission / handoff', 'Updated'],
    appointments: ['Current brand', 'Coordinator', 'Appointment (IST)', 'Status'],
    tasks: ['Team', 'Next action', 'Due (IST)', 'Priority'],
    whatsapp: ['Brand', 'Language', 'Owner', 'Status', 'Received'],
  }
  return (
    <div className="scroll-table">
      <table>
        <thead>
          <tr>
            {['Enquiry', ...fields[page], ''].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const brand = (
              <span className="flex items-center gap-2">
                <i className="dot" style={{ background: colors[r.origin] }} />
                {short[r.origin]}
              </span>
            )
            const country = (
              <span className="flex gap-2 items-center">
                <span className="text-base">{flags[r.country]}</span>
                {r.country}
              </span>
            )
            const state = <Status value={r.stage} />
            const cols =
              page === 'referrals'
                ? [
                    brand,
                    short[r.ref.to],
                    <Status value={r.ref.state} />,
                    when(r.ref.accepted || r.ref.at),
                  ]
                : page === 'tasks'
                  ? [
                      r.owner,
                      r.task,
                      when(r.due),
                      <Status value={r.due < now() ? 'Overdue' : 'Upcoming'} />,
                    ]
                  : page === 'appointments'
                    ? [short[r.brand], r.owner, when(r.appt), state]
                    : page === 'whatsapp'
                      ? [brand, r.lang, r.owner, state, ago(r.created)]
                      : [brand, country, page === 'crm' ? r.owner : r.kind, state, ago(r.created)]
            return (
              <tr key={r.id} onClick={() => open(r.id)}>
                <td>
                  <button
                    className="flex gap-2.5 items-center text-left"
                    onClick={(e) => {
                      e.stopPropagation()
                      open(r.id)
                    }}
                  >
                    <Avatar name={r.name} />
                    <span className="font-semibold text-slate-800">
                      {r.name}
                      <small className="block font-normal text-slate-500">ENQ-{r.id}</small>
                    </span>
                  </button>
                </td>
                {cols.map((c, i) => (
                  <td key={i}>{c}</td>
                ))}
                <td>
                  <ChevronRight size={15} color="#8491a1" />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {!rows.length && <Empty />}
    </div>
  )
}
