import React, { useEffect, useState } from 'react'
import {
  ArrowRightLeft,
  CalendarPlus,
  Phone,
  ShieldCheck,
  Send,
  Check,
  Clock3,
  Sparkles,
  ClipboardCheck,
} from 'lucide-react'
import {
  Modal,
  api,
  Btn,
  Field,
  Select,
  Banner,
  Spin,
  Status,
  Avatar,
  short,
  when,
  localInput,
  unix,
  now,
  day,
  price,
  Result,
} from './ui'

export default function Detail({ id, role, close, refresh, cfg, chat }) {
  const [r, put] = useState(null),
    [busy, setBusy] = useState(false),
    [err, error] = useState(''),
    [notice, tell] = useState(''),
    [tab, select] = useState(chat ? 'Messages' : 'Details')
  const [dest, to] = useState(''),
    [date, setDate] = useState(localInput(now() + day)),
    [amount, amt] = useState(4000),
    [reason, setReason] = useState('Completed')
  const [msg, write] = useState(''),
    [reply, incoming] = useState('reply'),
    [confirm, ask] = useState(false),
    [suggestion, show] = useState(null)
  async function load() {
    try {
      let row = await api('enquiries/' + id)
      put(row)
      to(row.origin === 'dr-rao' ? 'bscf' : 'dr-rao')
    } catch (e) {
      error(e.message)
    }
  }
  useEffect(() => {
    load()
  }, [id])
  async function act(op, value) {
    setBusy(true)
    error('')
    tell('')
    try {
      await api('enquiries/' + id, { version: r.version, op, value })
      await refresh()
      if (op === 'withdraw' && role === r.ref?.to) {
        close()
        return
      }
      await load()
      tell(
        'Saved · ' +
          ({
            grant: 'Awaiting acceptance',
            decline: 'No data shared',
            accept: 'Handoff complete',
            withdraw: 'Outreach stopped',
            reply: 'Simulated reply recorded',
          }[op] || 'Enquiry updated'),
      )
      write('')
      ask(false)
    } catch (e) {
      error(e.message)
    } finally {
      setBusy(false)
    }
  }
  async function suggest() {
    setBusy(true)
    error('')
    try {
      show(await api('assist', { mode: 'classify', brand: r.origin, text: r.note, lang: r.lang }))
    } catch (e) {
      error(e.message)
    } finally {
      setBusy(false)
    }
  }
  const admin = role === 'admin',
    team = r && (admin || role === r.brand),
    ref = r?.ref,
    active = r && r.consent && r.stage !== 'Closed',
    can = team && active
  const incomingRef = ref?.state === 'Pending' && (admin || role === ref.to)
  const tabs = [
    'Details',
    ...(r?.source === 'WhatsApp' && !r.restricted ? ['Messages'] : []),
    ...(!r?.restricted ? ['Activity'] : []),
  ]
  return (
    <Modal drawer title={'Enquiry · ENQ-' + id} close={close}>
      {err && (
        <div className="mx-5 mt-3">
          <Banner warn>
            {err}{' '}
            <button
              className="link"
              onClick={() => {
                error('')
                load()
              }}
            >
              Refresh
            </button>
          </Banner>
        </div>
      )}
      {!r ? (
        !err && <Spin />
      ) : (
        <>
          <div className="px-6 pt-5 flex items-center gap-3">
            <Avatar name={r.name} />
            <div className="flex-1">
              <h2>{r.name}</h2>
              <p className="hint">
                {r.contact} · {r.lang}
              </p>
            </div>
            <Status value={r.stage} />
          </div>
          <div className="tabs">
            {tabs.map((t) => (
              <button
                key={t}
                className={tab === t ? 'active' : ''}
                onClick={() => {
                  select(t)
                  tell('')
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <fieldset disabled={busy} className="p-6 space-y-5">
            {notice && <Banner good>{notice}</Banner>}
            {tab === 'Details' && (
              <>
                <div className="grid grid-cols-2 gap-y-4 gap-x-3">
                  {[
                    ['Origin brand', short[r.origin]],
                    ['Current team', short[r.brand]],
                    ['Channel', r.source],
                    ['Market', [r.city, r.country].filter(Boolean).join(', ')],
                    ['Enquiry type', r.kind],
                    ['Owner', r.owner],
                    ['Received (IST)', when(r.created)],
                    ['Campaign', r.campaign || '—'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <small className="block text-slate-500 mb-1">{k}</small>
                      <strong className="font-medium">{v}</strong>
                    </div>
                  ))}
                </div>
                {r.note && (
                  <div className="space-y-2">
                    <p className="bg-slate-50 p-3 rounded-lg leading-relaxed" dir="auto">
                      {r.note}
                    </p>
                    {(admin || role === r.origin) && r.kind !== 'Clinical question' && (
                      <>
                        <button className="link" onClick={suggest}>
                          <Sparkles size={15} />
                          {cfg.llm.configured
                            ? 'Classify message with ' + cfg.llm.provider
                            : 'Classify with local rules'}
                        </button>
                        <Result data={suggestion} />
                        {cfg.llm.configured && (
                          <p className="hint">
                            Sends the fictional message only. Suggestions never change the record.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                )}
                {r.restricted && (
                  <Banner>
                    Shared fields only. Original notes and conversations stay with the sending team.
                  </Banner>
                )}
                {r.kind === 'Clinical question' && (
                  <Banner warn>
                    For human clinical review only. No medical advice is generated.
                  </Banner>
                )}
                {r.due && (
                  <div className="box">
                    <div className="flex items-center justify-between gap-2">
                      <h3>{r.task}</h3>
                      <Status value={r.due < now() ? 'Overdue' : 'Upcoming'} />
                    </div>
                    <p>
                      {when(r.due)} IST {r.escalated ? ' · Backup notified' : ''}
                    </p>
                    {can && (
                      <div className="flex flex-wrap gap-2">
                        <Btn icon={Check} onClick={() => act('done')}>
                          {r.first ? 'Complete task' : 'Record first reply'}
                        </Btn>
                      </div>
                    )}
                  </div>
                )}
                {ref && (
                  <div className="box">
                    <div className="flex items-center justify-between">
                      <h3>Referral to {short[ref.to]}</h3>
                      <Status value={ref.state} />
                    </div>
                    <p className="hint">
                      {when(ref.at)} IST ·{' '}
                      {ref.state === 'Pending'
                        ? 'Permission granted, awaiting receipt'
                        : ref.state === 'Accepted'
                          ? 'Accepted ' + when(ref.accepted)
                          : 'No active transfer'}
                    </p>
                    {incomingRef && (
                      <Btn kind="primary" onClick={() => act('accept')}>
                        Accept handoff
                      </Btn>
                    )}
                    {can && ref.state === 'Pending' && (
                      <Btn onClick={() => act('cancel')}>Cancel handoff</Btn>
                    )}
                  </div>
                )}
                {can && !r.appt && (!ref || ref.state === 'Declined') && (
                  <div className="box">
                    <h3>
                      <ArrowRightLeft size={16} />
                      Cross-brand referral
                    </h3>
                    <Select
                      label="Receiving organisation"
                      options={Object.fromEntries(
                        Object.entries(short).filter(([k]) => k !== r.origin),
                      )}
                      value={dest}
                      onChange={to}
                    />
                    <p className="hint">
                      Record the fictional visitor’s decision. Granting permission shares contact,
                      country, language, enquiry type, source and coordination status for this
                      handoff. Notes and chat stay private.
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      <Btn kind="primary" icon={ShieldCheck} onClick={() => act('grant', dest)}>
                        Grant permission
                      </Btn>
                      <Btn onClick={() => act('decline', dest)}>Record refusal</Btn>
                    </div>
                  </div>
                )}
                {r.appt && (
                  <div className="box">
                    <h3>Consultation · {when(r.appt)} IST</h3>
                    <p>
                      {r.attended ? 'Attended' : 'Booked'}
                      {r.paid ? ' · ' + price(r.paid) + ' received' : ''}
                    </p>
                    {can && !r.attended && (
                      <Btn onClick={() => act('attend')}>Simulate attendance</Btn>
                    )}
                    {can && admin && r.attended && !r.paid ? (
                      <div className="flex items-end gap-2">
                        <Field label="Simulated payment (INR)">
                          <input
                            type="number"
                            min="1"
                            value={amount}
                            onChange={(e) => amt(+e.target.value)}
                          />
                        </Field>
                        <Btn onClick={() => act('pay', amount)}>Record payment</Btn>
                      </div>
                    ) : null}
                  </div>
                )}
                {can && (
                  <>
                    <div className="box">
                      <h3>Next steps</h3>
                      {!r.appt && (
                        <div className="flex gap-2 flex-wrap">
                          <Btn icon={Phone} onClick={() => act('contact')}>
                            Record contact
                          </Btn>
                          {r.kind === 'Consultation' && !r.qualified && (
                            <Btn icon={ClipboardCheck} onClick={() => act('qualify')}>
                              Mark qualified
                            </Btn>
                          )}
                        </div>
                      )}
                      <Field label="Date and time (IST)">
                        <input
                          type="datetime-local"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                        />
                      </Field>
                      <div className="flex gap-2 flex-wrap">
                        <Btn icon={Clock3} onClick={() => act('schedule', unix(date))}>
                          Set follow-up
                        </Btn>
                        {r.kind === 'Consultation' && !r.attended && ref?.state !== 'Pending' && (
                          <Btn
                            kind="primary"
                            icon={CalendarPlus}
                            onClick={() => act('book', unix(date))}
                          >
                            {r.appt ? 'Reschedule' : 'Book consultation'}
                          </Btn>
                        )}
                      </div>
                    </div>
                    <div className="box">
                      <h3>Close enquiry</h3>
                      <div className="flex gap-2">
                        <Select
                          className="grow"
                          label="Closure reason"
                          value={reason}
                          onChange={setReason}
                          options={['Completed', 'No response', 'Out of scope', 'Declined']}
                        />
                        <Btn onClick={() => act('close', reason)}>Close enquiry</Btn>
                      </div>
                    </div>
                  </>
                )}
                {r.reason && (
                  <Banner>
                    Closed · {r.reason}
                    {r.withdrawn &&
                      (r.reviewed ? ' · Privacy review complete' : ' · Privacy review pending')}
                  </Banner>
                )}
                {r.withdrawn && !r.reviewed && admin && (
                  <Btn onClick={() => act('privacy')}>Complete privacy task</Btn>
                )}
                {r.consent && (team || role === r.origin) && (
                  <div className="space-y-2">
                    <p className="hint">Contact consent v1 · recorded {when(r.created)} IST</p>
                    {confirm ? (
                      <div className="box">
                        <p>
                          This stops all outreach, removes receiving-team access and closes the
                          enquiry.
                        </p>
                        <div className="flex gap-3">
                          <Btn kind="danger" onClick={() => act('withdraw')}>
                            Confirm withdrawal
                          </Btn>
                          <Btn onClick={() => ask(false)}>Cancel</Btn>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="text-rose-700 text-xs font-medium"
                        onClick={() => ask(true)}
                      >
                        Withdraw contact and sharing permission
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
            {tab === 'Activity' && (
              <div className="history">
                {[...r.events].reverse().map((e, i) => (
                  <div key={i}>
                    <p>{e.text}</p>
                    <small>
                      {e.actor} · {when(e.at)} IST
                    </small>
                  </div>
                ))}
              </div>
            )}
            {tab === 'Messages' && (
              <>
                <Banner>WhatsApp simulation only. Nothing is sent outside this demo.</Banner>
                {r.messages.map((m, i) => (
                  <div key={i} className={'bubble ' + (m.in ? '' : 'out')}>
                    <p dir="auto">{m.text}</p>
                    <small>
                      {m.in ? 'Visitor' : 'Team'} · {when(m.at)}
                    </small>
                  </div>
                ))}
                {can && !r.restricted && (
                  <div className="box">
                    <Select
                      label="Direction"
                      options={{ reply: 'Team reply', inbound: 'Simulate incoming' }}
                      value={reply}
                      onChange={incoming}
                    />
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={msg}
                      onChange={(e) => write(e.target.value)}
                      placeholder="Write a fictional message"
                    />
                    <Btn
                      icon={Send}
                      kind="primary"
                      disabled={!msg.trim()}
                      onClick={() => act(reply, msg)}
                    >
                      Save message
                    </Btn>
                  </div>
                )}
              </>
            )}
          </fieldset>
        </>
      )}
    </Modal>
  )
}
