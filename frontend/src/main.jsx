import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ArrowRightLeft,
  ListChecks,
  MessagesSquare,
  Globe,
  ChartColumn,
  Sparkles,
  Settings2,
  UserRoundCheck,
  ChevronsUpDown,
  PanelLeft,
  Bell,
  Plus,
  ChevronRight,
  Search,
  ChevronLeft,
  Check,
  X,
} from 'lucide-react'
import '@fontsource-variable/inter'
import './style.css'
import {
  api,
  Btn,
  Modal,
  Spin,
  Empty,
  Banner,
  Logo,
  Title,
  Select,
  LeadTable,
  Avatar,
  Filters,
  now,
  when,
  roles,
  groups,
  isTeam,
  short,
  statuses,
} from './ui'
import Overview from './Overview'
import Detail from './Detail'
import { SiteList, Intake, Site } from './Intake'
import { Reports, Studio, Assistant } from './Tools'
import OwnerAssignments from './OwnerAssignments'

const nav = [
  [
    'Workspace',
    [
      ['overview', 'Overview', LayoutDashboard],
      ['crm', 'Enquiries', Users],
      ['tasks', 'Follow-ups', ListChecks],
      ['appointments', 'Appointments', CalendarDays],
      ['referrals', 'Referrals', ArrowRightLeft],
    ],
  ],
  [
    'Channels',
    [
      ['sites', 'Brand sites', Globe],
      ['whatsapp', 'WhatsApp', MessagesSquare],
      ['studio', 'Content studio', Sparkles],
    ],
  ],
  ['Insights', [['reports', 'Reports', ChartColumn]]],
  [
    'Settings',
    [
      ['owner-assignments', 'Owner assignments', UserRoundCheck],
      ['settings', 'AI connection', Settings2],
    ],
  ],
]
const entries = nav.flatMap((g) => g[1])
function allowed(p, role) {
  if (role === 'admin') return true
  if (role === 'marketing') return ['studio', 'reports', 'sites'].includes(p)
  if (role === 'management') return !['settings', 'owner-assignments'].includes(p)
  return ['crm', 'tasks', 'appointments', 'referrals', 'whatsapp', 'sites'].includes(p)
}
function Inbox({ all, page, open, add, brand, setBrand, role }) {
  const [query, type] = useState(''),
    [status, pick] = useState(''),
    [num, turn] = useState(0)
  const dataset = all.filter((r) =>
    page === 'tasks'
      ? r.due
      : page === 'appointments'
        ? r.appt
        : page === 'referrals'
          ? r.ref
          : page === 'whatsapp'
            ? r.source === 'WhatsApp' && !r.restricted
            : true,
  )
  const field = (r) =>
    page === 'referrals'
      ? r.ref.state
      : page === 'tasks'
        ? r.due < now()
          ? 'Overdue'
          : 'Upcoming'
        : r.stage
  const rows = dataset.filter(
    (r) =>
      (!brand || r.origin === brand) &&
      (!status || field(r) === status) &&
      [
        r.name,
        r.id,
        'ENQ-' + r.id,
        r.country,
        r.city,
        r.kind,
        r.owner,
        r.source,
        r.campaign,
        short[r.origin],
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  if (page === 'tasks') rows.sort((a, b) => a.due - b.due)
  if (page === 'appointments')
    rows.sort((a, b) => a.attended - b.attended || (a.attended ? b.appt - a.appt : a.appt - b.appt))
  if (page === 'referrals')
    rows.sort(
      (a, b) => (b.ref.state === 'Pending') - (a.ref.state === 'Pending') || b.ref.at - a.ref.at,
    )
  const count = Math.ceil(rows.length / 12),
    idx = Math.max(0, Math.min(num, count - 1))
  const opts =
    page === 'referrals'
      ? ['Pending', 'Accepted', 'Declined', 'Withdrawn']
      : page === 'tasks'
        ? ['Overdue', 'Upcoming']
        : statuses
  const desc = {
    crm: 'Search all enquiries and open a record to coordinate the next step.',
    whatsapp: 'Simulated conversations only. Select a visitor to see messages.',
    tasks: 'First replies are due within two staffed hours. Overdue tasks alert the backup.',
    appointments: 'Manage bookings and attendance in Bengaluru time.',
    referrals: 'Track permission and receiving-team acceptance separately.',
  }
  return (
    <>
      <Title name={entries.find((n) => n[0] === page)[1]} desc={desc[page]}>
        {['crm', 'whatsapp'].includes(page) && role !== 'management' && (
          <Btn kind="primary" icon={Plus} onClick={add}>
            {page === 'crm' ? 'New enquiry' : 'Simulate message'}
          </Btn>
        )}
      </Title>
      <article className="panel">
        <div className="p-4 flex flex-wrap gap-3">
          <div className="search grow">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search enquiries"
              placeholder="Search name, ID, market or owner"
              value={query}
              onChange={(e) => {
                type(e.target.value)
                turn(0)
              }}
            />
          </div>
          <Filters
            {...{
              brand,
              setBrand: (v) => {
                turn(0)
                setBrand(v)
              },
            }}
          />
          <Select
            label="Status"
            options={{ '': 'All statuses', ...Object.fromEntries(opts.map((o) => [o, o])) }}
            value={status}
            onChange={(v) => {
              pick(v)
              turn(0)
            }}
          />
        </div>
        <LeadTable rows={rows.slice(12 * idx, 12 * idx + 12)} page={page} open={open} />
        <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
          <span className="hint">
            {rows.length ? idx * 12 + 1 : 0}–{Math.min((idx + 1) * 12, rows.length)} of{' '}
            {rows.length}
          </span>
          <div className="flex gap-2">
            <Btn
              icon={ChevronLeft}
              aria-label="Previous page"
              disabled={!idx}
              onClick={() => turn(idx - 1)}
            />
            <Btn
              icon={ChevronRight}
              aria-label="Next page"
              disabled={idx + 1 >= count}
              onClick={() => turn(idx + 1)}
            />
          </div>
        </div>
      </article>
    </>
  )
}
function Desk({ cfg }) {
  const [role, switchTo] = useState(() =>
    roles[sessionStorage.role] ? sessionStorage.role : 'admin',
  )
  const defaultPage = (r) => (r === 'marketing' ? 'reports' : isTeam(r) ? 'crm' : 'overview')
  const [page, setPage] = useState(() => {
    let p = location.pathname.slice(1)
    return entries.some((x) => x[0] === p) && allowed(p, role) ? p : defaultPage(role)
  })
  const [modal, show] = useState(null),
    [mobile, menu] = useState(false),
    [hidden, hide] = useState(false)
  const [items, set] = useState(null),
    [err, error] = useState(''),
    [brand, setBrand] = useState(''),
    [days, setDays] = useState(30)
  const request = useRef(0),
    admin = role === 'admin',
    all = items || []
  function go(p, save = true) {
    if (!allowed(p, role)) p = defaultPage(role)
    setPage(p)
    menu(false)
    show(null)
    window.scrollTo(0, 0)
    if (save) history.pushState({}, '', '/' + p)
  }
  async function load() {
    const n = ++request.current
    try {
      const rows = role === 'marketing' ? [] : await api('enquiries', null, role)
      if (request.current === n) {
        set(rows)
        error('')
        if (isTeam(role))
          show((current) =>
            typeof current === 'number' && !rows.some((r) => r.id === current) ? null : current,
          )
      }
    } catch (e) {
      if (request.current === n) error(e.message)
    }
  }
  useEffect(() => {
    load()
    const interval = setInterval(load, 12000)
    const back = () => go(location.pathname.slice(1) || defaultPage(role), false)
    window.addEventListener('popstate', back)
    window.addEventListener('focus', load)
    return () => {
      clearInterval(interval)
      window.removeEventListener('popstate', back)
      window.removeEventListener('focus', load)
    }
  }, [role])
  useEffect(() => {
    document.title = entries.find((n) => n[0] === page)?.[1] + ' · PROFS'
  }, [page])
  function changeRole(r) {
    request.current++
    sessionStorage.setItem('role', r)
    set(null)
    setBrand('')
    switchTo(r)
    setPage(defaultPage(r))
    history.pushState({}, '', '/' + defaultPage(r))
    show(null)
    menu(false)
  }
  const open = (k) => show(k),
    add = () => show('new')
  const urgent = all.filter(
    (r) => (r.due && r.due < now()) || r.ref?.state === 'Pending' || (r.withdrawn && !r.reviewed),
  )
  const name = entries.find((n) => n[0] === page)?.[1]
  const counts = {
    crm: all.filter((r) => r.stage === 'New').length,
    referrals: all.filter((r) => r.ref?.state === 'Pending').length,
  }
  return (
    <div className={'layout ' + (mobile ? 'mobile ' : '') + (hidden ? 'collapsed' : '')}>
      {mobile && <button aria-label="Close sidebar" className="veil" onClick={() => menu(false)} />}
      <aside>
        <div className="logo-area">
          <Logo />
          <button className="lg:hidden" aria-label="Close menu" onClick={() => menu(false)}>
            <X size={18} />
          </button>
        </div>
        <nav>
          {nav.map(([label, links]) => {
            const list = links.filter(([p]) => allowed(p, role))
            return list.length ? (
              <div key={label}>
                <h4>{label}</h4>
                {list.map(([p, n, Icon]) => (
                  <a
                    className={page === p ? 'active' : ''}
                    aria-current={page === p ? 'page' : undefined}
                    key={p}
                    href={'/' + p}
                    onClick={(e) => {
                      if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault()
                        go(p)
                      }
                    }}
                  >
                    <Icon size={18} />
                    {n}
                    {counts[p] > 0 && <span className="counter">{counts[p]}</span>}
                  </a>
                ))}
              </div>
            ) : null
          })}
        </nav>
        <div className="side-bottom">
          <button className="user" onClick={() => show('roles')}>
            <Avatar name={admin ? 'Demo Admin' : roles[role]} />
            <span>
              <b>{admin ? 'Demo Admin' : roles[role]}</b>
              <small>{admin ? 'Administrator' : 'Switch demo role'}</small>
            </span>
            <ChevronsUpDown size={16} />
          </button>
        </div>
      </aside>
      <div className="work">
        <header className="bar">
          <div className="flex items-center gap-3">
            <button
              aria-label="Toggle sidebar"
              className="icon"
              onClick={() => (window.innerWidth < 1024 ? menu(true) : hide(!hidden))}
            >
              <PanelLeft size={18} />
            </button>
            <span className="divider" />
            <span className="text-slate-500 hidden sm:inline">Workspace</span>
            <ChevronRight size={14} className="text-slate-400 hidden sm:inline" />
            <b className="font-medium">{name}</b>
          </div>
          <div className="flex items-center gap-4">
            <span className="local">
              <i />
              Local demo
            </span>
            <span className="divider" />
            <button
              aria-label="Notifications"
              className="icon relative"
              onClick={() => show('notifications')}
            >
              <Bell size={19} />
              {urgent.length > 0 && <i className="ping" />}
            </button>
            <button
              title="Switch demo role"
              aria-label="Switch demo role"
              onClick={() => show('roles')}
            >
              <Avatar name={admin ? 'Demo Admin' : roles[role]} />
            </button>
          </div>
        </header>
        <main className="content">
          {err && (
            <div className="mb-4">
              <Banner warn>
                {err}{' '}
                <button className="link" onClick={load}>
                  Retry
                </button>
              </Banner>
            </div>
          )}
          {!items && !err ? (
            <Spin />
          ) : page === 'overview' ? (
            <Overview
              {...{ all, add, open, go, admin }}
              filters={{ brand, setBrand, days, setDays }}
            />
          ) : page === 'sites' ? (
            <SiteList />
          ) : page === 'studio' ? (
            <Studio role={role} cfg={cfg} />
          ) : page === 'reports' ? (
            <Reports role={role} />
          ) : page === 'owner-assignments' ? (
            <OwnerAssignments cfg={cfg} />
          ) : page === 'settings' ? (
            <Assistant cfg={cfg} />
          ) : (
            <Inbox key={page} {...{ all, page, open, add, brand, setBrand, role }} />
          )}
          <footer>
            Fictional demo data <span>·</span> Times in IST <span>·</span>{' '}
            {cfg.llm.configured ? cfg.llm.provider + ' configured' : 'Offline rules'}
          </footer>
        </main>
      </div>
      {modal === 'new' && (
        <Modal
          title={page === 'whatsapp' ? 'Simulate incoming message' : 'New enquiry'}
          close={() => show(null)}
        >
          <div className="p-6">
            <Intake
              cfg={cfg}
              brand={isTeam(role) ? role : brand || 'celldna'}
              locked={isTeam(role)}
              fixedChannel={page === 'whatsapp'}
              source={page === 'whatsapp' ? 'WhatsApp' : 'Google Organic'}
              onSave={(id) => {
                setBrand('')
                load()
                open(id)
              }}
            />
          </div>
        </Modal>
      )}
      {typeof modal === 'number' && (
        <Detail
          id={modal}
          role={role}
          close={() => show(null)}
          refresh={load}
          cfg={cfg}
          chat={page === 'whatsapp'}
        />
      )}
      {modal === 'roles' && (
        <Modal title="Switch demo role" close={() => show(null)}>
          <div className="p-5 space-y-2">
            <Banner>
              Role simulation only. Anyone with local access can switch views. Management is
              read-only. Marketing sees reports and drafts.
            </Banner>
            {Object.entries(roles).map(([k, v]) => (
              <button key={k} className="role" disabled={role === k} onClick={() => changeRole(k)}>
                <Avatar name={v} />
                {v}
                {role === k && <Check size={17} />}
              </button>
            ))}
          </div>
        </Modal>
      )}
      {modal === 'notifications' && (
        <Modal title="Notifications" close={() => show(null)}>
          <div className="p-5 space-y-2">
            {urgent.length ? (
              urgent.map((r) => (
                <button key={r.id} className="role" onClick={() => open(r.id)}>
                  <Avatar name={r.name} />
                  <div>
                    {r.name} · ENQ-{r.id}
                    <p className="hint">
                      {r.withdrawn
                        ? 'Privacy review due'
                        : r.ref?.state === 'Pending'
                          ? 'Handoff awaiting acceptance'
                          : r.task + ' overdue · ' + when(r.due)}
                    </p>
                  </div>
                  <ChevronRight size={16} />
                </button>
              ))
            ) : (
              <Empty text="No pending alerts" />
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
function App() {
  const [cfg, set] = useState(null),
    [err, say] = useState('')
  useEffect(() => {
    api('config')
      .then(set)
      .catch((e) => say(e.message))
  }, [])
  const path = location.pathname.slice(1).replace(/\/$/, '')
  if (err)
    return (
      <div className="max-w-lg p-10 mx-auto">
        <Banner warn>Could not reach the local API. {err}</Banner>
        <Btn className="mt-4" onClick={() => location.reload()}>
          Retry
        </Btn>
      </div>
    )
  if (!cfg) return <Spin />
  return groups.includes(path) ? <Site brand={path} cfg={cfg} /> : <Desk cfg={cfg} />
}
createRoot(document.getElementById('root')).render(<App />)
