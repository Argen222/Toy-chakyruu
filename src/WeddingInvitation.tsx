import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { CONFIG } from './config'
import { submitRsvp, type RsvpState } from './rsvp'

const couplePhoto = `${import.meta.env.BASE_URL}images/wedding-couple.jpg`

type Locale = 'ru' | 'kg'
type IconName =
  | 'arrow'
  | 'calendar'
  | 'cake'
  | 'check'
  | 'glass'
  | 'heart'
  | 'map'
  | 'music'
  | 'phone'
  | 'plate'
  | 'rings'
  | 'star'
  | 'whatsapp'

const copy = {
  ru: {
    wedding: 'мы женимся',
    scroll: 'листайте',
    greeting: 'Дорогие наши родные и друзья!',
    invite:
      'С большой радостью приглашаем вас разделить с нами самый счастливый день нашей жизни — день нашей свадьбы. Ваше присутствие сделает этот праздник по-настоящему особенным.',
    dear: 'Дорогой(ая)',
    dateEyebrow: 'сохраните дату',
    month: 'Июнь 2027',
    countdown: 'До нашей свадьбы осталось',
    arrived: 'Этот день настал!',
    days: 'дней',
    hours: 'часов',
    minutes: 'минут',
    seconds: 'секунд',
    program: 'Программа дня',
    location: 'Место торжества',
    dress: 'Дресс-код',
    dressText: 'Будем рады, если вы поддержите цветовую гамму нашего праздника',
    noWhite: 'Просим воздержаться от белого цвета',
    wishes: 'Пожелания',
    rsvp: 'Подтверждение',
    rsvpText: 'Пожалуйста, подтвердите присутствие до 1 июня 2027',
    contacts: 'По всем вопросам',
    organizer: 'Организатор',
    call: 'Позвонить',
    addCalendar: 'Добавить в календарь',
    open: 'Нажмите, чтобы открыть приглашение',
    love: 'С любовью,',
  },
  kg: {
    wedding: 'биз үйлөнөбүз',
    scroll: 'ылдый сүрүңүз',
    greeting: 'Кымбаттуу туугандарыбыз жана досторубуз!',
    invite:
      'Сиздерди жашообуздагы эң бактылуу күндү — үйлөнүү тоюбузду биз менен бирге өткөрүүгө чын жүрөктөн чакырабыз. Сиздердин катышууңуздар майрамыбызды өзгөчө кылат.',
    dear: 'Урматтуу',
    dateEyebrow: 'күндү белгилеп коюңуз',
    month: 'Июнь 2027',
    countdown: 'Тойго чейин калды',
    arrived: 'Бул күн келди!',
    days: 'күн',
    hours: 'саат',
    minutes: 'мүнөт',
    seconds: 'секунд',
    program: 'Күндүн программасы',
    location: 'Той өтүүчү жер',
    dress: 'Дресс-код',
    dressText: 'Майрамыбыздын түстөрүн колдосоңуздар кубанычтабыз',
    noWhite: 'Ак түстөгү кийимден баш тартууңуздарды суранабыз',
    wishes: 'Каалоолор',
    rsvp: 'Катышууну ырастоо',
    rsvpText: 'Катышууңузду 2027-жылдын 1-июнуна чейин ырастаңыз',
    contacts: 'Бардык суроолор боюнча',
    organizer: 'Уюштуруучу',
    call: 'Чалуу',
    addCalendar: 'Календарга кошуу',
    open: 'Чакырууну ачуу үчүн басыңыз',
    love: 'Сүйүү менен,',
  },
} as const

const program = [
  ['17:00', 'Сбор гостей · welcome-фуршет', 'glass'],
  ['18:00', 'Начало торжества', 'rings'],
  ['19:00', 'Праздничный ужин', 'plate'],
  ['21:00', 'Первый танец молодых', 'heart'],
  ['22:30', 'Свадебный торт', 'cake'],
  ['23:30', 'Завершение вечера', 'star'],
] as const

const programKg = [
  'Конокторду тосуп алуу · welcome-фуршет',
  'Салтанаттын башталышы',
  'Майрамдык кечки тамак',
  'Жаштардын биринчи бийи',
  'Үйлөнүү тоюнун торту',
  'Кеченин аякташы',
]

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: (
      <>
        <path d="M12 4v15M6.5 14.5 12 20l5.5-5.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4m8-4v4M3 10h18" />
      </>
    ),
    cake: (
      <>
        <path d="M5 11h14v9H5zM7 11V8h10v3M9 8V5m6 3V5M4 15c2 2 4-2 6 0s4-2 6 0 3 0 4 0" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    glass: (
      <>
        <path d="M4 4h7l-1 8a3 3 0 0 1-5 0L4 4Zm9 0h7l-1 8a3 3 0 0 1-5 0l-1-8ZM8 15v5m-3 0h6m6-5v5m-3 0h6" />
      </>
    ),
    heart: (
      <path d="M20.8 5.8a5.5 5.5 0 0 0-7.8 0L12 6.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    map: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    music: (
      <>
        <path d="M9 18V5l10-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="16" cy="16" r="3" />
      </>
    ),
    phone: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    ),
    plate: (
      <>
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="3" />
        <path d="M3 4v7m2-7v7M4 11v9m17-16v16m-3-16c0 4 3 4 3 4" />
      </>
    ),
    rings: (
      <>
        <circle cx="9" cy="13" r="6" />
        <circle cx="15" cy="13" r="6" />
        <path d="m7 5 2-3 2 3m2 0 2-3 2 3" />
      </>
    ),
    star: (
      <>
        <path d="m12 2 1.6 6.4L20 10l-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6L12 2Z" />
        <path d="m19 17 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z" />
      </>
    ),
    whatsapp: (
      <>
        <path d="M21 11.5a8.8 8.8 0 0 1-9 8.5 9.3 9.3 0 0 1-4-.9L3 21l1.6-4.8A8.3 8.3 0 0 1 3 11.5a9 9 0 0 1 18 0Z" />
        <path d="M8 7.5c.5 4 3.5 7 8 8" />
      </>
    ),
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </g>
    </svg>
  )
}

function Ornament() {
  return (
    <div className="ornament" aria-hidden="true">
      <span />
      <svg viewBox="0 0 120 32">
        <path d="M1 16c16 0 16-12 30-12 13 0 14 24 29 24S76 4 90 4s14 12 29 12M43 16c7-10 27-10 34 0-7 10-27 10-34 0Z" />
      </svg>
      <span />
    </div>
  )
}

function Petals({ count = 8 }: { count?: number }) {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <i
          key={index}
          style={
            {
              '--petal-x': `${7 + ((index * 17) % 90)}%`,
              '--petal-delay': `${index * -2.3}s`,
              '--petal-speed': `${11 + (index % 4) * 2}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

function Section({
  children,
  id,
  className = '',
}: {
  children: ReactNode
  id?: string
  className?: string
}) {
  return (
    <section id={id} className={`reveal wedding-section ${className}`}>
      {children}
    </section>
  )
}

function Countdown({ locale }: { locale: Locale }) {
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, done: false })

  useEffect(() => {
    const update = () => {
      const distance = new Date(CONFIG.isoDate).getTime() - Date.now()
      if (distance <= 0) return setTime({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true })
      setTime({
        days: Math.floor(distance / 86400000),
        hours: Math.floor((distance / 3600000) % 24),
        minutes: Math.floor((distance / 60000) % 60),
        seconds: Math.floor((distance / 1000) % 60),
        done: false,
      })
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const labels = [copy[locale].days, copy[locale].hours, copy[locale].minutes, copy[locale].seconds]
  const values = [time.days, time.hours, time.minutes, time.seconds]
  return (
    <div className="countdown">
      <p className="eyebrow">{time.done ? copy[locale].arrived : copy[locale].countdown}</p>
      <div className="count-grid">
        {values.map((value, index) => (
          <div className="count-card" key={labels[index]}>
            <strong key={value}>{String(value).padStart(2, '0')}</strong>
            <span>{labels[index]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function RsvpForm({ locale }: { locale: Locale }) {
  const initialState: RsvpState = { ok: false, message: '' }
  const [state, formAction, pending] = useActionState(submitRsvp, initialState)

  if (state.ok) {
    return (
      <div className="rsvp-success" role="status">
        <div className="flying-envelope">
          <span />
        </div>
        <Icon name="heart" size={34} />
        <h3>{locale === 'ru' ? 'Спасибо! Мы вас ждём' : 'Рахмат! Биз сизди күтөбүз'}</h3>
        <div className="gold-sparkles" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    )
  }

  return (
    <form action={formAction} className="rsvp-form">
      <input name="website" className="honeypot" tabIndex={-1} autoComplete="off" />
      <input type="hidden" name="locale" value={locale} />
      <label>
        <span>{locale === 'ru' ? 'Имя и фамилия' : 'Аты-жөнүңүз'}</span>
        <input name="name" required maxLength={120} autoComplete="name" placeholder="Ваше имя" />
      </label>
      <fieldset>
        <legend>{locale === 'ru' ? 'Будете ли вы?' : 'Сиз келесизби?'}</legend>
        {[
          ['yes', locale === 'ru' ? 'С радостью приду' : 'Кубануу менен келем'],
          ['plus-one', locale === 'ru' ? 'Приду с парой' : 'Жубайым менен келем'],
          ['no', locale === 'ru' ? 'К сожалению, не смогу' : 'Тилекке каршы, келе албайм'],
        ].map(([value, label]) => (
          <label className="choice" key={value}>
            <input type="radio" name="attendance" value={value} required />
            <i />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label>
        <span>{locale === 'ru' ? 'Количество гостей' : 'Коноктордун саны'}</span>
        <select name="guestCount" defaultValue="1">
          {[1, 2, 3, 4, 5].map((number) => (
            <option key={number}>{number}</option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>{locale === 'ru' ? 'Предпочтения в напитках' : 'Суусундук тандоо'}</legend>
        {[
          ['wine', 'Вино'],
          ['champagne', 'Шампанское'],
          ['spirits', 'Крепкие напитки'],
          ['soft', 'Безалкогольные'],
        ].map(([value, label]) => (
          <label className="choice" key={value}>
            <input type="checkbox" name="drinks" value={value} />
            <i />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label>
        <span>{locale === 'ru' ? 'Пожелание молодым' : 'Жаштарга каалоо'}</span>
        <textarea name="message" maxLength={1000} rows={3} placeholder="Несколько тёплых слов..." />
      </label>
      {state.message && (
        <p className="form-error" role="alert">
          {state.message}
        </p>
      )}
      <button className="gold-button submit-button" disabled={pending} type="submit">
        {pending ? 'Отправляем...' : locale === 'ru' ? 'Отправить ответ' : 'Жооп жөнөтүү'}
        <Icon name="arrow" size={18} />
      </button>
    </form>
  )
}

// Дата в формате iCalendar (UTC): 20270620T120000Z
const toIcsDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

export default function WeddingInvitation() {
  const [locale, setLocale] = useState<Locale>('ru')
  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [guest, setGuest] = useState('Гость')
  const [colorName, setColorName] = useState('молочный')
  const audioRef = useRef<HTMLAudioElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const ambientTimerRef = useRef<number | null>(null)
  const t = copy[locale]

  useEffect(() => {
    document.documentElement.lang = locale === 'ru' ? 'ru' : 'ky'
  }, [locale])

  useEffect(() => {
    const name = new URLSearchParams(window.location.search).get('guest')
    if (name) setGuest(name.slice(0, 80))
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (entry) => entry.isIntersecting && entry.target.classList.add('is-visible'),
        ),
      { threshold: 0.13 },
    )
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  const stopAmbient = () => {
    if (ambientTimerRef.current) window.clearInterval(ambientTimerRef.current)
    ambientTimerRef.current = null
    audioContextRef.current?.close()
    audioContextRef.current = null
  }

  const startAmbient = () => {
    if (CONFIG.musicUrl && audioRef.current) {
      audioRef.current.volume = 0
      void audioRef.current.play()
      const started = performance.now()
      const fade = () => {
        if (!audioRef.current) return
        audioRef.current.volume = Math.min(0.6, ((performance.now() - started) / 2500) * 0.6)
        if (audioRef.current.volume < 0.6) requestAnimationFrame(fade)
      }
      fade()
      return
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const master = context.createGain()
    master.gain.setValueAtTime(0.0001, context.currentTime)
    master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 2.5)
    master.connect(context.destination)
    audioContextRef.current = context
    const notes = [261.63, 329.63, 392, 493.88, 392, 329.63]
    let index = 0
    const playNote = () => {
      const now = context.currentTime
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = notes[index++ % notes.length]
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.12)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8)
      oscillator.connect(gain).connect(master)
      oscillator.start(now)
      oscillator.stop(now + 3)
    }
    playNote()
    ambientTimerRef.current = window.setInterval(playNote, 900)
  }

  const toggleMusic = () => {
    if (playing) {
      if (audioRef.current) audioRef.current.pause()
      stopAmbient()
      setPlaying(false)
    } else {
      startAmbient()
      setPlaying(true)
    }
  }

  const openInvitation = () => {
    setOpened(true)
    if (!playing) {
      startAmbient()
      setPlaying(true)
    }
    window.setTimeout(
      () => document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' }),
      1300,
    )
  }

  const addCalendar = () => {
    const start = new Date(CONFIG.isoDate)
    const end = new Date(start.getTime() + CONFIG.durationHours * 3600000)
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//toy-chakyruu//wedding//RU',
      'BEGIN:VEVENT',
      `UID:wedding-${toIcsDate(start)}@toy-chakyruu`,
      `DTSTAMP:${toIcsDate(new Date())}`,
      `DTSTART:${toIcsDate(start)}`,
      `DTEND:${toIcsDate(end)}`,
      `SUMMARY:Свадьба ${CONFIG.groom} и ${CONFIG.bride}`,
      `LOCATION:${CONFIG.restaurant}, ${CONFIG.address.replace(/,/g, '\\,')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    link.download = `wedding-${CONFIG.date.replace(/\s*·\s*/g, '-')}.ics`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return (
    <main className={`invitation ${opened ? 'is-opened' : ''}`}>
      {CONFIG.musicUrl && <audio ref={audioRef} src={CONFIG.musicUrl} loop preload="none" />}
      <div className="paper-grain" aria-hidden="true" />
      <div className="top-controls">
        <div className="locale-switch" aria-label="Выбор языка">
          <button className={locale === 'ru' ? 'active' : ''} onClick={() => setLocale('ru')}>
            RU
          </button>
          <span />
          <button className={locale === 'kg' ? 'active' : ''} onClick={() => setLocale('kg')}>
            KG
          </button>
        </div>
      </div>

      <div className={`intro ${opened ? 'opened' : ''}`}>
        <Petals count={11} />
        <button className="envelope-scene" onClick={openInvitation} aria-label={t.open}>
          <span className="envelope-letter">
            <small>Wedding invitation</small>
            <strong>
              {CONFIG.groom}
              <em>&</em>
              {CONFIG.bride}
            </strong>
          </span>
          <span className="envelope-body" />
          <span className="envelope-flap" />
          <span className="wax-seal">{CONFIG.initials}</span>
        </button>
        <p>{t.open}</p>
      </div>

      <section id="hero" className="hero wedding-section">
        <div className="botanical botanical-left" aria-hidden="true">
          <i />
          <i />
          <i />
          <b />
          <b />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">{t.wedding}</p>
          <h1>
            <span>{CONFIG.groom}</span>
            <em>&</em>
            <span>{CONFIG.bride}</span>
          </h1>
          <p className="hero-date">{CONFIG.date}</p>
        </div>
        <div className="arch-frame hero-photo">
          <img
            src={couplePhoto}
            alt="Молодожёны в летнем саду"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="photo-vignette" />
        </div>
        <div className="scroll-cue">
          <span>{t.scroll}</span>
          <Icon name="arrow" size={18} />
        </div>
      </section>

      <Section className="message-section">
        <Ornament />
        <p className="eyebrow">{locale === 'ru' ? 'приглашение' : 'чакыруу'}</p>
        <h2>{t.greeting}</h2>
        <p className="lead">{t.invite}</p>
        <div className="personal-note">
          <span>{t.dear}</span>
          <strong>{guest}</strong>
        </div>
      </Section>

      <Section className="calendar-section">
        <p className="eyebrow">{t.dateEyebrow}</p>
        <h2>{t.month}</h2>
        <div className="calendar-card">
          <div className="calendar-days">
            {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
              <b key={day}>{day}</b>
            ))}
          </div>
          <div className="calendar-grid">
            <span />
            {Array.from({ length: 30 }, (_, index) => (
              <span className={index + 1 === 20 ? 'wedding-day' : ''} key={index + 1}>
                {index + 1}
                {index + 1 === 20 && (
                  <svg viewBox="0 0 60 50" aria-hidden="true">
                    <path d="M30 44C25 37 6 27 7 14 8 4 23 2 30 12 37 2 52 4 53 14c1 13-18 23-23 30Z" />
                  </svg>
                )}
              </span>
            ))}
          </div>
        </div>
        <Countdown locale={locale} />
      </Section>

      <Section className="program-section">
        <p className="eyebrow">{CONFIG.date}</p>
        <h2>{t.program}</h2>
        <div className="timeline">
          {program.map(([time, title, icon], index) => (
            <div className="timeline-item" key={time}>
              <div className="timeline-icon">
                <Icon name={icon} size={23} />
              </div>
              <time>{time}</time>
              <p>{locale === 'ru' ? title : programKg[index]}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="venue-section">
        <Ornament />
        <p className="eyebrow">{t.location}</p>
        <h2>{CONFIG.restaurant}</h2>
        <div className="arch-frame venue-photo">
          <img src={couplePhoto} alt="Усадьба и сад ресторана" loading="lazy" decoding="async" />
        </div>
        <p className="venue-address">
          <Icon name="map" size={19} />
          {CONFIG.address}
        </p>
        <div className="button-row">
          <a className="outline-button" href={CONFIG.map2gis} target="_blank" rel="noreferrer">
            Открыть в 2GIS
          </a>
          <a className="outline-button" href={CONFIG.googleMaps} target="_blank" rel="noreferrer">
            Google Maps
          </a>
        </div>
        <div className="map-card" aria-label="Схема расположения">
          <svg viewBox="0 0 400 210" aria-hidden="true">
            <path
              className="map-road"
              d="M-20 50c90 30 120 20 180 0s110-10 260 22M50-20c30 80 32 130 10 250M260-20c-5 60 18 100 80 145s30 85 20 110"
            />
            <path className="map-route" d="M30 165c80-45 118-12 170-58s72-25 110-48" />
            <circle cx="310" cy="59" r="10" />
          </svg>
          <div className="map-pin">
            <Icon name="map" size={25} />
            <span>{CONFIG.restaurant}</span>
          </div>
        </div>
      </Section>

      <Section className="dress-section">
        <p className="eyebrow">{t.dress}</p>
        <h2>{t.dressText}</h2>
        <div className="swatches">
          {[
            ['#c7ad8f', 'бежевый'],
            ['#d8b4a6', 'пудровый'],
            ['#a8b5a0', 'шалфей'],
            ['#f5eee4', 'молочный'],
            ['#594139', 'шоколад'],
          ].map(([color, name]) => (
            <button
              key={name}
              onClick={() => setColorName(name)}
              aria-label={name}
              className={colorName === name ? 'selected' : ''}
              style={{ '--swatch-color': color } as CSSProperties}
            />
          ))}
        </div>
        <p className="color-name">{colorName}</p>
        <p className="small-note">{t.noWhite}</p>
      </Section>

      <Section className="wishes-section">
        <Ornament />
        <p className="eyebrow">{t.wishes}</p>
        <div className="wish-list">
          <article>
            <span>01</span>
            <p>
              Ваше внимание — лучший подарок. Если хотите сделать нам приятное, мы будем благодарны
              за вклад в бюджет нашей молодой семьи.
            </p>
          </article>
          <article>
            <span>02</span>
            <p>Пожалуйста, не дарите цветы: после торжества мы улетаем в свадебное путешествие.</p>
          </article>
          <article>
            <span>03</span>
            <p>Приходите без детей, чтобы отдохнуть и разделить этот вечер вместе с нами.</p>
          </article>
        </div>
      </Section>

      <Section id="rsvp" className="rsvp-section">
        <p className="eyebrow">RSVP</p>
        <h2>{t.rsvp}</h2>
        <p className="lead">{t.rsvpText}</p>
        <RsvpForm locale={locale} />
      </Section>

      <Section className="contacts-section">
        <p className="eyebrow">{t.contacts}</p>
        <h2>
          {t.organizer} {CONFIG.planner}
        </h2>
        <p>{CONFIG.phone}</p>
        <div className="button-row">
          <a className="outline-button icon-button" href={`tel:${CONFIG.phoneLink}`}>
            <Icon name="phone" size={18} />
            {t.call}
          </a>
          <a
            className="outline-button icon-button"
            href={CONFIG.whatsapp}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="whatsapp" size={18} />
            WhatsApp
          </a>
        </div>
      </Section>

      <footer className="final-section">
        <Petals count={9} />
        <div className="bouquet" aria-hidden="true">
          <i />
          <i />
          <i />
          <b />
          <b />
          <b />
        </div>
        <p>{t.love}</p>
        <h2>
          {CONFIG.groom}
          <em>&</em>
          {CONFIG.bride}
        </h2>
        <span>{CONFIG.date}</span>
        <button className="gold-button calendar-button" onClick={addCalendar}>
          <Icon name="calendar" size={18} />
          {t.addCalendar}
        </button>
      </footer>

      {opened && (
        <button
          className={`music-button ${playing ? 'playing' : ''}`}
          onClick={toggleMusic}
          aria-label={playing ? 'Выключить музыку' : 'Включить музыку'}
        >
          <span className="sound-waves">
            <i />
            <i />
            <i />
          </span>
          <span className="music-disc">
            <Icon name="music" size={20} />
          </span>
        </button>
      )}
    </main>
  )
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext
  }
}
