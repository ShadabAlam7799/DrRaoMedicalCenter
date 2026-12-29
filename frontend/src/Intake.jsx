import React, { useState } from 'react'
import {
  CheckCircle2,
  Send,
  Sparkles,
  MessageCircle,
  ExternalLink,
  Microscope,
  HeartPulse,
  Dna,
} from 'lucide-react'
import { api, Btn, Select, Field, Banner, Result, Title, short, groups, colors } from './ui'
import BrandPage from './brand-sites/BrandPage'
const translated = {
  Consultation: 'استشارة',
  Research: 'بحث',
  Partnership: 'شراكة',
  General: 'استفسار عام',
  'Clinical question': 'سؤال طبي',
  English: 'الإنجليزية',
  Arabic: 'العربية',
  UAE: 'الإمارات',
  'Saudi Arabia': 'السعودية',
  Qatar: 'قطر',
  Kuwait: 'الكويت',
  Oman: 'عُمان',
  Bahrain: 'البحرين',
  Dubai: 'دبي',
  'Abu Dhabi': 'أبو ظبي',
  Sharjah: 'الشارقة',
  Riyadh: 'الرياض',
  Jeddah: 'جدة',
  Dammam: 'الدمام',
  Doha: 'الدوحة',
  'Kuwait City': 'مدينة الكويت',
  Manama: 'المنامة',
  Muscat: 'مسقط',
  Salalah: 'صلالة',
  Direct: 'مباشر',
  'Google Organic': 'بحث جوجل',
  WhatsApp: 'واتساب',
  Referral: 'إحالة',
  Instagram: 'إنستغرام',
  LinkedIn: 'لينكد إن',
}
const brands = {
  'dr-rao': {
    icon: HeartPulse,
    kind: 'Consultation',
    desc: [
      'Tell a coordinator how to reach you. The team will follow up to discuss scheduling.',
      'أخبر المنسق بكيفية التواصل معك لمناقشة موعد الاستشارة.',
    ],
  },
  bscf: {
    icon: Microscope,
    kind: 'Research',
    desc: [
      'Connect with our team about scientific education, research or an institutional collaboration.',
      'تواصل مع فريقنا بشأن التعليم العلمي أو البحث أو التعاون المؤسسي.',
    ],
  },
  celldna: {
    icon: Dna,
    kind: 'Partnership',
    desc: [
      'Introduce your organisation or ask our team about a possible collaboration.',
      'عرّفنا بمؤسستك أو اسأل فريقنا عن فرص التعاون.',
    ],
  },
}
export function Intake({
  cfg,
  brand = 'celldna',
  source = 'Google Organic',
  lang = 'English',
  site = false,
  onSave,
  locked = false,
  fixedChannel = false,
}) {
  const params = new URLSearchParams(location.search)
  const fresh = () => ({
    ticket: crypto.randomUUID(),
    origin: brand,
    name: '',
    contact: '',
    country: 'UAE',
    city: 'Dubai',
    lang,
    source,
    kind: site ? '' : brands[brand].kind,
    campaign: (params.get('utm_campaign') || '').slice(0, 64),
    note: '',
    consent: false,
  })
  const [f, set] = useState(fresh),
    [choiceErrors, setChoiceErrors] = useState({}),
    [busy, wait] = useState(''),
    [error, err] = useState(''),
    [saved, done] = useState(null),
    [result, show] = useState(null)
  const ar = site && lang === 'Arabic',
    tr = (a, b) => (ar ? b : a)
  function field(k) {
    return {
      value: f[k],
      onChange: (e) => {
        set({ ...f, [k]: e.target.value })
        if (k === 'note') show(null)
      },
    }
  }
  function choice(k, opts, label) {
    const required = site && (k === 'kind' || k === 'source')
    const errorId = k === 'kind' ? 'enquiry-type-error' : 'source-channel-error'
    const options = Array.isArray(opts)
      ? Object.fromEntries(opts.map((s) => [s, ar ? translated[s] || s : s]))
      : opts
    return (
      <Field label={label}>
        <Select
          label={label}
          value={f[k]}
          options={required ? { '': tr('None', 'بدون تحديد'), ...options } : options}
          required={required}
          aria-invalid={choiceErrors[k]}
          aria-describedby={choiceErrors[k] ? errorId : undefined}
          onInvalid={(e) => {
            if (!required) return
            e.preventDefault()
            setChoiceErrors((errors) => ({ ...errors, [k]: true }))
            const select = e.currentTarget
            if (select.form.querySelector('select:invalid') === select) select.focus()
          }}
          onChange={(v) => {
            if (choiceErrors[k]) setChoiceErrors((errors) => ({ ...errors, [k]: false }))
            set({
              ...f,
              [k]: v,
              ...(k === 'country' ? { city: cfg.markets[v][0] } : {}),
              ...(k === 'origin' ? { kind: brands[v].kind } : {}),
            })
          }}
        />
        {choiceErrors[k] && (
          <small id={errorId} role="alert" className="text-red-700">
            {k === 'kind'
              ? tr('Enquiry type can not be none.', 'يرجى اختيار نوع الاستفسار.')
              : tr('Source channel can not be none.', 'يرجى اختيار قناة التواصل.')}
          </small>
        )}
      </Field>
    )
  }
  async function submit(e) {
    e.preventDefault()
    err('')
    wait('save')
    try {
      const r = await api('intake', { ...f, lang: site ? lang : f.lang })
      done(r.id)
      onSave?.(r.id)
    } catch (x) {
      err(x.message)
    } finally {
      wait('')
    }
  }
  async function suggest() {
    err('')
    wait('ai')
    try {
      show(await api('assist', { mode: 'classify', brand: f.origin, lang: f.lang, text: f.note }))
    } catch (x) {
      err(x.message)
    } finally {
      wait('')
    }
  }
  function example() {
    const sample = f.origin === 'celldna' ? 'Consultation' : brands[f.origin].kind
    set({
      ...f,
      name: tr('Ahmed Hassan', 'أحمد حسن'),
      contact: 'ahmed.demo@example.org',
      campaign: 'GCC pilot',
      kind: site ? f.kind : sample,
      note:
        sample === 'Research'
          ? tr(
              'Our institute would like to discuss research collaboration.',
              'نود مناقشة التعاون البحثي مع مؤسستكم.',
            )
          : tr('I would like to request a consultation.', 'أود طلب موعد استشارة.'),
    })
    show(null)
  }
  if (saved)
    return (
      <div className="p-8 text-center space-y-5">
        <CheckCircle2 size={46} className="mx-auto text-teal-600" />
        <h2>
          {tr('Enquiry received', 'تم استلام الاستفسار')} · ENQ-{saved}
        </h2>
        <p>{tr('Saved locally. No messages were sent.', 'تم الحفظ محليًا ولم تُرسل أي رسائل.')}</p>
        <Btn
          onClick={() => {
            set(fresh())
            done(null)
          }}
        >
          {tr('Submit another', 'تقديم استفسار آخر')}
        </Btn>
      </div>
    )
  return (
    <form className="space-y-4" onSubmit={submit}>
      <fieldset className="space-y-4" disabled={!!busy}>
        <div className="flex items-center justify-between gap-2">
          <h2>
            {site
              ? tr('Send an enquiry', 'أرسل استفسارًا')
              : tr('Enquiry details', 'بيانات الاستفسار')}
          </h2>
          <button type="button" className="link" onClick={example}>
            <Sparkles size={14} />
            {tr('Fill example', 'تعبئة مثال')}
          </button>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {!site && !locked && choice('origin', short, 'Origin brand')}
          <Field label={tr('Full name', 'الاسم الكامل')}>
            <input
              required
              minLength={2}
              maxLength={64}
              {...field('name')}
              placeholder={tr('Fictional name', 'اسم افتراضي')}
            />
          </Field>
          <Field label={tr('Email or phone', 'البريد الإلكتروني أو الهاتف')}>
            <input
              required
              minLength={5}
              maxLength={90}
              {...field('contact')}
              placeholder="example@example.org"
              dir="ltr"
            />
          </Field>
          {choice('country', Object.keys(cfg.markets), tr('Country', 'الدولة'))}
          {choice('city', cfg.markets[f.country], tr('City', 'المدينة'))}
          {choice('kind', cfg.kinds, tr('Enquiry type', 'نوع الاستفسار'))}
          {!site && choice('lang', ['English', 'Arabic'], 'Preferred language')}
          {!fixedChannel && choice('source', cfg.sources, tr('Source channel', 'قناة التواصل'))}
          {!site && (
            <Field label="Campaign (optional)">
              <input {...field('campaign')} maxLength={64} />
            </Field>
          )}
          <Field label={tr('Message', 'الرسالة')} wide>
            <textarea
              rows={3}
              maxLength={500}
              {...field('note')}
              required={f.source === 'WhatsApp'}
              placeholder={tr(
                'Use fictional details only. Omit medical information.',
                'استخدم بيانات افتراضية فقط ولا تذكر معلومات طبية.',
              )}
            />
          </Field>
        </div>
        {!site && f.note && (
          <>
            <button type="button" className="link" disabled={!!busy} onClick={suggest}>
              <Sparkles size={15} />
              {busy === 'ai'
                ? 'Checking…'
                : cfg.llm.configured
                  ? 'Suggest type with AI'
                  : 'Suggest type with local rules'}
            </button>
            {cfg.llm.configured && (
              <p className="hint">
                Suggest sends the fictional message to {cfg.llm.provider}. Do not include personal
                details.
              </p>
            )}{' '}
            {result && (
              <div className="flex items-center gap-3">
                <Result data={result} />
                <Btn onClick={() => set({ ...f, kind: result.output })}>Use suggestion</Btn>
              </div>
            )}
          </>
        )}
        {f.source === 'WhatsApp' && (
          <Banner>
            {tr(
              'Simulated WhatsApp. Submitting records one inbound message.',
              'هذه محاكاة لواتساب. عند الإرسال يتم تسجيل رسالة واردة.',
            )}
          </Banner>
        )}
        <label className="check">
          <input
            type="checkbox"
            required
            checked={f.consent}
            onChange={(e) => set({ ...f, consent: e.target.checked })}
          />
          <span>
            {tr(
              'I agree to contact from this organisation about this fictional enquiry. Sharing with another brand requires separate permission.',
              'أوافق على تواصل هذه المؤسسة معي بشأن هذا الاستفسار الافتراضي. تتطلب المشاركة مع جهة أخرى إذنًا منفصلاً.',
            )}
          </span>
        </label>
        {error && <Banner warn>{error}</Banner>}
        <Btn type="submit" kind="primary" disabled={!!busy} className="w-full" icon={Send}>
          {busy === 'save' ? tr('Saving…', 'جارٍ الحفظ…') : tr('Submit enquiry', 'إرسال الاستفسار')}
        </Btn>
      </fieldset>
    </form>
  )
}
export function SiteList() {
  return (
    <>
      <Title
        name="Brand sites"
        desc="Three local entry points share one intake system. Open a form in a new tab."
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {groups.map((k) => {
          const b = brands[k]
          return (
            <article key={k} className="panel p-6 flex flex-col gap-4">
              <div
                className="site-symbol"
                style={{ background: colors[k] + '15', color: colors[k] }}
              >
                <b.icon size={34} />
              </div>
              <h2>{short[k]}</h2>
              <p className="text-slate-500 grow leading-6">{b.desc[0]}</p>
              <a
                className="btn"
                href={'/' + k + '?utm_campaign=GCC-pilot'}
                target="_blank"
                rel="noreferrer"
              >
                Open site <ExternalLink size={15} />
              </a>
              <a
                className="link justify-center"
                href={'/' + k + '?lang=ar'}
                target="_blank"
                rel="noreferrer"
              >
                العربية <ExternalLink size={14} />
              </a>
            </article>
          )
        })}
      </div>
      <div className="mt-6">
        <Banner>
          For the referral walkthrough, open CellDNA India, use “Fill example”, select Consultation
          and a source channel, then submit. Return to the CRM to record the visitor’s decision.
        </Banner>
      </div>
    </>
  )
}
function Chat({ cfg, brand, lang, ar }) {
  const [q, setQ] = useState(''),
    [log, setLog] = useState([]),
    [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    if (!q.trim()) return
    setBusy(true)
    try {
      const r = await api('assist', { mode: 'chat', text: q, brand, lang })
      setLog([{ q, ...r }, ...log])
      setQ('')
    } catch (e) {
      setLog([{ q, output: e.message }, ...log])
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="chat-box">
      <h2 className="flex gap-2 items-center">
        <MessageCircle size={18} />
        {ar ? 'مساعد الزوار' : 'Visitor assistant'}
      </h2>
      <p className="hint my-2">
        {ar
          ? 'اسأل عن طريقة التواصل أو المواعيد أو الإحالات. استخدم بيانات افتراضية فقط.'
          : 'Ask how to contact the team, book or request a referral. Use fictional details only.'}{' '}
        · {cfg.llm.configured ? cfg.llm.provider : ar ? 'دون اتصال' : 'Offline'}
      </p>
      <form className="flex gap-2" onSubmit={submit}>
        <input
          aria-label={ar ? 'سؤال' : 'Question'}
          required
          value={q}
          maxLength={250}
          onChange={(e) => setQ(e.target.value)}
          placeholder={ar ? 'كيف أتواصل مع الفريق؟' : 'How can I contact the team?'}
        />
        <Btn type="submit" disabled={busy} aria-label={ar ? 'إرسال السؤال' : 'Ask'} icon={Send} />
      </form>
      {busy && <p>…</p>}
      {log.map((m, i) => (
        <div key={i} className="mt-3">
          <b>{m.q}</b>
          <p className="my-1">{m.output}</p>
          <small>
            {m.via} {m.error}
          </small>
        </div>
      ))}
    </div>
  )
}
export function Site({ brand, cfg }) {
  const p = new URLSearchParams(location.search)
  const [ar, setArabic] = useState(p.get('lang') === 'ar')
  const lang = ar ? 'Arabic' : 'English'

  function switchLanguage() {
    const url = new URL(location.href)
    if (ar) url.searchParams.delete('lang')
    else url.searchParams.set('lang', 'ar')
    history.replaceState(history.state, '', url)
    setArabic(!ar)
  }

  return (
    <BrandPage
      brand={brand}
      ar={ar}
      onLanguage={switchLanguage}
      assistant={<Chat cfg={cfg} lang={lang} brand={brand} ar={ar} />}
    >
      <div className="mb-5">
        <Banner>
          {ar
            ? 'عرض محلي فقط. لا تستخدم بيانات حقيقية.'
            : 'Local demo only. Please use fictional data.'}
        </Banner>
      </div>
      <Intake
        site
        brand={brand}
        cfg={cfg}
        lang={lang}
        source={cfg.sources.includes(p.get('utm_source')) ? p.get('utm_source') : ''}
      />
    </BrandPage>
  )
}
