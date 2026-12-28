import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, Clock3, Globe2, Mail, MapPin,
  Menu, Phone, Plus, X,
} from 'lucide-react'
import { office, pages } from './content'
import './brand.css'

function External({ href, children }) {
  return (
    <a className="bp-link" href={href} target="_blank" rel="noopener noreferrer">
      {children} <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  )
}

function SiteHeader({ page, t, onLanguage }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const menu = useRef(null)
  const close = () => setOpen(false)
  useEffect(() => {
    if (open) menu.current.querySelector('a').focus()
  }, [open])

  function dismiss(e) {
    if (open && e.key === 'Escape') {
      close()
      toggle.current.focus()
    }
  }

  return (
    <header
      className="bp-header"
      onKeyDown={dismiss}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
    >
      <div className="bp-wrap">
        <a href="#top" className="bp-name" onClick={close}>
          <span><page.icon size={26} aria-hidden="true" /></span>
          {page.name}
        </a>
        <nav ref={menu} id="brand-menu" aria-label={t('Site navigation', 'تصفّح الموقع')} data-open={open}>
          <a href="#topics" onClick={close}>{page.topicsTitle}</a>
          <a href="#about" onClick={close}>{page.aboutLabel}</a>
          <a href="#faq" onClick={close}>{t('FAQs', 'الأسئلة الشائعة')}</a>
          <a href="#contact" onClick={close}>{t('Contact', 'التواصل')}</a>
        </nav>
        <div className="bp-actions">
          <button
            className="bp-language"
            lang={t('ar', 'en')}
            onClick={() => { close(); onLanguage() }}
          >
            <Globe2 size={17} aria-hidden="true" /> {t('العربية', 'English')}
          </button>
          <a className="bp-button" href="#enquiry" onClick={close}>
            {t('Enquire', 'استفسار')} <ArrowRight size={17} aria-hidden="true" />
          </a>
          <button
            ref={toggle}
            className="bp-toggle"
            aria-expanded={open}
            aria-controls="brand-menu"
            aria-label={t('Menu', 'القائمة')}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function Visit({ t }) {
  return (
    <section id="contact" className="bp-contact">
      <h2>{t('Visit the center', 'زيارة المركز')}</h2>
      <div>
        <MapPin />
        <div>
          <strong>{t('Dr Rao Medical Center', 'مركز الدكتور راو الطبي')}</strong>
          <p>{t(
            '531, 2nd Main Road, 2nd Stage, Doddigunta, Indiranagar, Bengaluru 560038, India',
            '٥٣١، الطريق الرئيسي الثاني، المرحلة الثانية، دوديغونتا، إنديراناغار، بنغالورو ٥٦٠٠٣٨، الهند',
          )}</p>
          <External href={office.map}>{t('Get directions', 'عرض الاتجاهات')}</External>
        </div>
      </div>
      <div>
        <Clock3 />
        <div>
          <strong>{t('Center hours', 'ساعات عمل المركز')}</strong>
          <p>{t('Monday to Saturday, 10 am – 6 pm IST', 'الاثنين إلى السبت، ١٠ صباحًا – ٦ مساءً بتوقيت الهند')}</p>
        </div>
      </div>
      <div><Phone /><a dir="ltr" href={'tel:' + office.phone.replaceAll(' ', '')}>{office.phone}</a></div>
      <div><Mail /><a dir="ltr" href={'mailto:' + office.email}>{office.email}</a></div>
    </section>
  )
}

export default function BrandPage({ brand, ar, onLanguage, assistant, children }) {
  const t = (en, arabic) => ar ? arabic : en
  const page = pages[brand](t)
  useEffect(() => {
    document.title = page.name + ' · ' + page.topicsTitle
    document.documentElement.lang = ar ? 'ar' : 'en'
  }, [ar, page.name, page.topicsTitle])

  useEffect(() => {
    // The page mounts after the configuration request, including on deep links.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <div className="brand-page" data-brand={brand} id="top" dir={ar ? 'rtl' : 'ltr'}>
      <SiteHeader page={page} t={t} onLanguage={onLanguage} />
      <main>
        <section className="bp-hero">
          <div className="bp-wrap bp-split">
            <div>
              <p className="bp-location">
                <MapPin size={16} aria-hidden="true" /> {t('Bengaluru, India', 'بنغالورو، الهند')}
              </p>
              <h1>{page.headline} <span>{page.emphasis}</span></h1>
              <p className="bp-intro">{page.intro}</p>
              <div className="bp-calls">
                <a className="bp-button" href="#enquiry">{page.action}<ArrowRight size={19} /></a>
                <a className="bp-link" href="#about">{page.aboutLabel}<ArrowDown size={16} /></a>
              </div>
            </div>
            <div className="bp-photo">
              <img src={page.hero} alt={page.heroAlt} />
            </div>
          </div>
        </section>

        <section className="bp-wrap bp-block" id="topics">
          <h2>{page.topicsTitle}</h2>
          <div className="bp-topics">
            {page.topics.map(([Icon, title, body]) => (
              <article key={title}>
                <Icon size={27} strokeWidth={1.7} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bp-wrap bp-about" id="about">
          <img loading="lazy" width="340" height="340" src={page.aboutImage} alt={page.aboutAlt} />
          <div>
            <h2>{page.aboutTitle}</h2>
            <p>{page.aboutText}</p>
            <ul>
              {page.highlights.map((item) => (
                <li key={item}><Check size={18} aria-hidden="true" />{item}</li>
              ))}
            </ul>
            <External href={page.reference[1]}>{page.reference[0]}</External>
          </div>
        </section>

        <div className="bp-wrap bp-block bp-split bp-info">
          <section id="faq">
            <h2>{t('Frequently asked questions', 'الأسئلة الشائعة')}</h2>
            {page.questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<Plus size={19} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </section>
          <Visit t={t} />
        </div>

        <section id="enquiry" className="bp-enquiry">
          <div className="bp-wrap bp-block bp-split">
            <div className="bp-enquiry-intro">
              <h2>{page.action}</h2>
              <p>{page.enquiryNote}</p>
              {assistant}
            </div>
            <div className="panel p-6 sm:p-8">{children}</div>
          </div>
        </section>
      </main>
      <footer className="bp-wrap bp-footer">
        <a href="#top">{page.name}</a>
        <External href={page.website}>{t('Official website', 'الموقع الرسمي')}</External>
      </footer>
    </div>
  )
}
