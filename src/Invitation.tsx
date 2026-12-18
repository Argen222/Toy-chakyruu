import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  attendanceOptions,
  optionLabel,
  relationshipOptions,
  type Language,
  type Wedding,
  type Wish,
} from './data'
import { loadWishes, sendRsvp, type RsvpError, type RsvpResult } from './rsvp'

const heading = 'font-script text-[clamp(2.5rem,11.5vw,2.9rem)] leading-[1.15] text-wine'
const kicker = 'font-label text-sm leading-6 tracking-[.13em] text-muted uppercase'
const field =
  'min-h-[54px] w-full rounded-[.9rem] border border-[#c8ac86] bg-transparent px-3.5 py-3 text-base text-letter'
const button =
  'inline-flex min-h-[52px] items-center justify-center rounded-full border border-wine px-6 text-sm tracking-[.13em] uppercase transition-colors'
type Translate = (ky: string, ru: string) => string

const monthNames = [
  'январь',
  'февраль',
  'март',
  'апрель',
  'май',
  'июнь',
  'июль',
  'август',
  'сентябрь',
  'октябрь',
  'ноябрь',
  'декабрь',
]

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Icon({ type }: { type: 'music' | 'scroll' | 'pause' | 'check' | 'pin' }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === 'music' && (
        <path d="M9 18V6l12-3v12M9 18a3 2 0 1 1-6 0 3 2 0 1 1 6 0Zm12-3a3 2 0 1 1-6 0 3 2 0 1 1 6 0Z" />
      )}
      {type === 'scroll' && <path d="m6 7 6 6 6-6M6 13l6 6 6-6" />}
      {type === 'pause' && <path d="M9 5v14M15 5v14" />}
      {type === 'check' && <path d="m5 12 5 5 9-10" />}
      {type === 'pin' && (
        <>
          <path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.3" />
        </>
      )}
    </svg>
  )
}

// Золотой вензель-разделитель.
function Divider({ className = 'mb-12' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 208 28"
      className={`mx-auto block h-auto w-52 max-w-[62%] text-gold ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
    >
      <path d="M2 14h62M144 14h62" />
      <path d="M64 14c10 0 12-9 22-9 9 0 11 9 18 9s9-9 18-9c10 0 12 9 22 9" />
      <path d="M64 14c10 0 12 9 22 9 9 0 11-9 18-9s9 9 18 9c10 0 12-9 22-9" />
      <path d="M104 4.5c2.6 3 2.6 6.5 0 9.5-2.6-3-2.6-6.5 0-9.5Zm0 19c2.6-3 2.6-6.5 0-9.5-2.6 3-2.6 6.5 0 9.5Z" />
      <circle cx="50" cy="14" r="1.6" fill="currentColor" />
      <circle cx="158" cy="14" r="1.6" fill="currentColor" />
    </svg>
  )
}

// Корона-вензель над таймером.
function Crest() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 176 64"
      className="absolute top-2 left-1/2 w-44 -translate-x-1/2 text-[#d6b064]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 46c22 0 30-14 50-14 14 0 18 9 30 9s16-9 30-9c20 0 28 14 50 14" />
      <path d="M58 32c-10-6-8-18 2-18 7 0 9 8 3 10M118 32c10-6 8-18-2-18-7 0-9 8-3 10" />
      <path d="M74 30 80 12l8 10 8-10 6 18" />
      <circle cx="80" cy="10" r="2" fill="currentColor" />
      <circle cx="96" cy="10" r="2" fill="currentColor" />
      <circle cx="88" cy="20" r="2.4" fill="currentColor" />
      <path d="M88 46c3 3 3 7 0 10-3-3-3-7 0-10Z" />
    </svg>
  )
}

function Corner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 70 70"
      className={`corner ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    >
      <path d="M4 66V20C4 10 10 4 20 4h46" />
      <path d="M10 60V24c0-8 6-14 14-14h36" opacity=".55" />
      <path d="M20 4c0 10-6 16-16 16M30 18c-6 0-10 4-10 10 6 0 10-4 10-10Z" />
      <circle cx="40" cy="10" r="1.6" fill="currentColor" />
      <circle cx="10" cy="40" r="1.6" fill="currentColor" />
    </svg>
  )
}

function Flower({ x, y, r }: { x: number; y: number; r: number }) {
  const ring = (count: number, distance: number, rx: number, ry: number, fill: string, turn = 0) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (360 / count) * i + turn
      return (
        <ellipse
          key={`${count}-${i}`}
          cx={x}
          cy={y - distance}
          rx={rx}
          ry={ry}
          fill={fill}
          stroke="#8e2a3e40"
          strokeWidth=".6"
          transform={`rotate(${angle} ${x} ${y})`}
        />
      )
    })
  return (
    <g>
      {ring(8, r * 0.52, r * 0.42, r * 0.55, 'url(#petal-outer)')}
      {ring(7, r * 0.32, r * 0.34, r * 0.44, 'url(#petal-mid)', 20)}
      {ring(5, r * 0.15, r * 0.24, r * 0.3, 'url(#petal-inner)', 40)}
      <circle cx={x} cy={y} r={r * 0.12} fill="#fff1e6" />
    </g>
  )
}

function Peonies() {
  return (
    <>
      {['is-left', 'is-right'].map((side) => (
        <svg key={side} aria-hidden="true" viewBox="0 0 100 150" className={`peonies ${side}`}>
          <defs>
            <radialGradient id="petal-outer" cx="50%" cy="70%" r="70%">
              <stop offset="0" stopColor="#f6d3cf" />
              <stop offset=".7" stopColor="#d88d98" />
              <stop offset="1" stopColor="#a9435a" />
            </radialGradient>
            <radialGradient id="petal-mid" cx="50%" cy="75%" r="70%">
              <stop offset="0" stopColor="#fbe4de" />
              <stop offset="1" stopColor="#df9ea7" />
            </radialGradient>
            <radialGradient id="petal-inner" cx="50%" cy="80%" r="70%">
              <stop offset="0" stopColor="#fff3ec" />
              <stop offset="1" stopColor="#eab3b6" />
            </radialGradient>
            <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8fa883" />
              <stop offset="1" stopColor="#4f6b47" />
            </linearGradient>
          </defs>
          <path d="M18 88C2 74 4 52 10 40c12 14 16 32 8 48Z" fill="url(#leaf)" />
          <path d="M60 128c20-2 34 6 40 16-18 4-32-2-40-16Z" fill="url(#leaf)" />
          <path d="M30 140c-14-8-26-6-30 4 12 6 22 4 30-4Z" fill="url(#leaf)" />
          <Flower x={44} y={52} r={26} />
          <Flower x={36} y={108} r={34} />
          <Flower x={76} y={92} r={20} />
        </svg>
      ))}
    </>
  )
}

function Calendar({ tr, wedding }: { tr: Translate; wedding: Wedding }) {
  const weekdays = [
    ['дш', 'пн'],
    ['шш', 'вт'],
    ['шр', 'ср'],
    ['бш', 'чт'],
    ['жм', 'пт'],
    ['иш', 'сб'],
    ['жк', 'вс'],
  ] as const
  const offset = (new Date(wedding.year, wedding.month - 1, 1).getDay() + 6) % 7
  const daysInMonth = new Date(wedding.year, wedding.month, 0).getDate()
  const weeks = Math.ceil((offset + daysInMonth) / 7)
  return (
    <section
      className="relative z-10 -mt-9 px-7 text-center"
      aria-label={tr('Майрамдын күнү', 'Дата торжества')}
    >
      <Divider />
      <div className="mx-auto max-w-[21rem]">
        <h2 className={`${heading} text-[2.6rem]`}>
          {monthNames[wedding.month - 1]} {wedding.year}
        </h2>
        <table className="mt-5 w-full table-fixed border-collapse">
          <thead>
            <tr className="border-b border-line">
              {weekdays.map(([ky, ru]) => (
                <th key={ky} scope="col" className="pb-3 font-label text-sm font-normal">
                  {tr(ky, ru)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: weeks }, (_, week) => (
              <tr key={week}>
                {Array.from({ length: 7 }, (_, weekday) => {
                  const date = week * 7 + weekday - offset + 1
                  return (
                    <td key={weekday} className="h-11 text-[1.05rem]">
                      {date === wedding.day ? (
                        <span className="inline-grid size-9 place-items-center rounded-full bg-wine text-parchment ring-1 ring-[#c9a45c] ring-offset-3 ring-offset-champagne">
                          {date}
                          <span className="sr-only">{tr(' — үйлөнүү той', ' — день свадьбы')}</span>
                        </span>
                      ) : date >= 1 && date <= daysInMonth ? (
                        date
                      ) : null}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className={`${kicker} mt-7`}>{tr('Майрамдын башталышы', 'Начало праздника')}</p>
        <p className="mt-1 font-label text-[2.4rem] leading-tight tracking-[.06em] text-wine">
          {wedding.time}
        </p>
      </div>
    </section>
  )
}

function Countdown({ tr, start }: { tr: Translate; start: Date }) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((start.getTime() - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [start])
  const n = left ?? 0
  const units = [
    [Math.floor(n / 86400), 'күн', 'дней'],
    [Math.floor(n / 3600) % 24, 'саат', 'часов'],
    [Math.floor(n / 60) % 60, 'мүнөт', 'минут'],
    [n % 60, 'секунд', 'секунд'],
  ] as const
  return (
    <section className="relative isolate mt-18 overflow-hidden pb-18 text-center">
      <div className="velvet relative border-y border-[#c9a45c] px-8 pt-[6.4rem] pb-[6.6rem] text-gilt shadow-[inset_0_0_4rem_#1402088c] before:pointer-events-none before:absolute before:inset-[8px_0] before:border-y before:border-[#d6b0648c] after:pointer-events-none after:absolute after:inset-[3.1rem_1.1rem_3rem] after:rounded-[50%_50%_.3rem_.3rem/7rem_7rem_.3rem_.3rem] after:border-2 after:border-[#d4aa55b3]">
        <Crest />
        <h2 className="font-script text-[clamp(2.1rem,9vw,2.5rem)] leading-tight">
          {tr('Салтанатка чейин', 'До события осталось')}
        </h2>
        {left === 0 ? (
          <p className="mt-5 text-base">{tr('Салтанат башталды.', 'Праздник уже начался.')}</p>
        ) : (
          <div className="mx-auto mt-5 grid max-w-[19rem] grid-cols-4 divide-x divide-[#d6b06466]">
            {units.map(([number, ky, ru], i) => (
              <div key={ru} className="grid gap-2 px-1">
                <strong className="font-label text-[clamp(1.8rem,8vw,3.05rem)] leading-none font-normal tabular-nums">
                  {left === null ? '—' : String(number).padStart(i === 0 ? 1 : 2, '0')}
                </strong>
                <span className="font-label text-[12px] uppercase">{tr(ky, ru)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <Peonies />
    </section>
  )
}

function Wishes({
  tr,
  lang,
  active,
  wedding,
}: {
  tr: Translate
  lang: Language
  active: boolean
  wedding: Wedding
}) {
  const [wishes, setWishes] = useState<Wish[] | null>(null)
  const [error, setError] = useState(false)
  const track = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (!active) return
    const ctrl = new AbortController()
    loadWishes(wedding, ctrl.signal)
      .then(setWishes)
      .catch(() => {
        if (!ctrl.signal.aborted) {
          setWishes(wedding.wishes)
          setError(!wedding.wishes.length)
        }
      })
    return () => ctrl.abort()
  }, [active, wedding])

  const card =
    'flex min-h-48 shrink-0 basis-[min(84%,21rem)] snap-start flex-col rounded-3xl border border-line bg-parchment shadow-[0_8px_28px_#4c0b1817]'

  return (
    <section id="wishes" className="mt-15 scroll-mt-6">
      <Divider />
      <div className="px-5 text-center">
        <p className={kicker}>{tr('Конокторубуздун тилектери', 'Пожелания наших гостей')}</p>
        <h2 className={`${heading} mt-2`}>{tr('Жылуу сөздөр', 'Тёплые слова')}</h2>
      </div>
      <ul
        ref={track}
        aria-label={tr('Коноктордун тилектери', 'Пожелания гостей')}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            track.current?.scrollBy({
              left: event.key === 'ArrowRight' ? 300 : -300,
              behavior: reducedMotion() ? 'instant' : 'smooth',
            })
          }
        }}
        className="wishes-track mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-3 pt-1 pb-3 [scroll-padding-inline:12px]"
      >
        {(wishes ?? []).map((wish, index) => (
          <li key={`${wish.name}-${index}`} className={`${card} gap-2 p-5`}>
            <span aria-hidden="true" className="h-9 font-script text-6xl leading-none text-gold">
              “
            </span>
            <p className="text-base break-words">{wish.wish}</p>
            <p className="mt-auto pt-2 text-sm break-words">
              <strong>{wish.name}</strong>
              {wish.relationship && (
                <span className="ml-2 text-muted">
                  {optionLabel(relationshipOptions, wish.relationship, lang)}
                </span>
              )}
            </p>
          </li>
        ))}
        <li className={`${card} justify-center gap-4 px-5 py-6 text-center text-sm text-muted`}>
          <span className="font-script text-4xl text-wine">
            {tr('Жүрөктөн чыккан тилек', 'Пожелание от сердца')}
          </span>
          {!wishes?.length && (
            <p role="status">
              {error
                ? tr('Тилектер азыр жеткиликсиз.', 'Пожелания пока недоступны.')
                : wishes
                  ? tr('Азырынча жарыяланган тилек жок.', 'Опубликованных пожеланий пока нет.')
                  : tr('Тилектер жүктөлүүдө…', 'Загружаем пожелания…')}
            </p>
          )}
          <a
            href="#rsvp"
            className="flex min-h-11 items-center justify-center underline underline-offset-4"
          >
            {tr('Тилек жазуу', 'Оставить пожелание')}
          </a>
        </li>
      </ul>
    </section>
  )
}

function Rsvp({ tr, lang, wedding }: { tr: Translate; lang: Language; wedding: Wedding }) {
  const [wish, setWish] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<RsvpError | ''>('')
  const [saved, setSaved] = useState<RsvpResult | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      setSaved(await sendRsvp(wedding, new FormData(event.currentTarget)))
    } catch (failure) {
      setError(
        failure instanceof Error && failure.message === 'invalid' ? 'invalid' : 'unavailable',
      )
    } finally {
      setPending(false)
    }
  }

  const select = (name: string, options: readonly (readonly [string, string, string])[]) => (
    <select name={name} className={field} defaultValue="" required>
      <option value="" disabled>
        {tr('Тандаңыз…', 'Выберите…')}
      </option>
      {options.map(([value, ky, ru]) => (
        <option key={value} value={value}>
          {lang === 'ky' ? ky : ru}
        </option>
      ))}
    </select>
  )

  return (
    <section id="rsvp" className="mt-15 scroll-mt-6 px-3">
      <div className="relative rounded-[1.6rem] border border-line bg-parchment px-[clamp(1.2rem,6.8vw,2.2rem)] pt-[3.4rem] pb-8 shadow-[0_8px_28px_#4c0b1817]">
        <Corner className="top-3 left-3" />
        <Corner className="right-3 bottom-3 rotate-180" />
        {saved ? (
          <div role="status" className="py-7 text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full border border-wine text-wine">
              <Icon type="check" />
            </div>
            <h2 className={heading}>{tr('Рахмат!', 'Спасибо!')}</h2>
            <p className="mt-4">
              {saved.declined
                ? tr(
                    'Жообуңуз үчүн рахмат, сизди сагынабыз.',
                    'Спасибо за ответ. Нам будет вас не хватать.',
                  )
                : tr('Жообуңуз жөнөтүлдү.', 'Ваш ответ отправлен.')}
            </p>
            {saved.wishPending && (
              <p className="mt-3 text-sm text-muted">
                {tr(
                  'Тилегиңиз текшерүүдөн кийин жарыяланат.',
                  'Ваше пожелание появится после проверки.',
                )}
              </p>
            )}
            {saved.wishPending && (
              <a
                href="#wishes"
                className="mt-3 inline-flex min-h-11 items-center px-3 text-sm text-wine underline underline-offset-4"
              >
                {tr('Тилектерди көрүү', 'К пожеланиям')}
              </a>
            )}
          </div>
        ) : (
          <>
            <div className="text-center">
              <p className={kicker}>
                {tr('Келериңизди билдирип коюңуз.', 'Пожалуйста, подтвердите своё присутствие.')}
              </p>
              <h2 className={`${heading} mt-2`}>
                {tr('Биз менен бирге болосузбу?', 'Будете с нами?')}
              </h2>
            </div>
            <form onSubmit={submit} className="mt-7 grid gap-4">
              <div hidden>
                <label>
                  Website
                  <input tabIndex={-1} name="website" autoComplete="off" />
                </label>
              </div>
              <label className="grid gap-2 text-sm font-medium">
                {tr('Аты-жөнүңүз', 'Ваше имя')}
                <input name="name" required maxLength={100} autoComplete="name" className={field} />
                <span className="font-normal text-muted">
                  {tr(
                    'Жубайыңыз менен — экөөнүн атын жазыңыз',
                    'С супругом или супругой — впишите оба имени',
                  )}
                </span>
              </label>
              <label className="grid gap-2 text-sm font-medium">
                {tr('Жообуңуз', 'Ваш ответ')}
                {select('attendance', attendanceOptions)}
              </label>
              <label className="grid gap-2 text-sm font-medium">
                {tr('Той ээлерине ким болосуз?', 'Кем вы приходитесь хозяевам торжества?')}
                {select('relationship', relationshipOptions)}
              </label>
              <label className="grid gap-2 text-sm font-medium">
                {tr('Каалоо-тилегиңиз (милдеттүү эмес)', 'Пожелание (необязательно)')}
                <textarea
                  name="wish"
                  value={wish}
                  onChange={(event) => setWish(event.target.value)}
                  maxLength={300}
                  rows={4}
                  className={`${field} resize-y`}
                />
                <span className="flex justify-between gap-2 font-normal text-muted">
                  <span>
                    {tr(
                      'Тилегиңизди той ээлери жана коноктор окуйт',
                      'Пожелание и имя увидят хозяева и гости',
                    )}
                  </span>
                  <span className="shrink-0 tabular-nums">{wish.length} / 300</span>
                </span>
              </label>
              <button
                type="submit"
                disabled={pending}
                className={`${button} cursor-pointer bg-wine text-parchment enabled:hover:bg-night disabled:cursor-wait`}
              >
                {pending
                  ? tr('Жөнөтүлүүдө…', 'Отправляем…')
                  : tr('Жооп жөнөтүү', 'Отправить ответ')}
              </button>
              {error && (
                <p role="alert" className="text-sm text-wine">
                  {error === 'invalid'
                    ? tr('Талааларды текшериңиз.', 'Проверьте заполнение полей.')
                    : tr(
                        'Жооп сакталган жок. Кайра аракет кылыңыз.',
                        'Не удалось сохранить ответ. Попробуйте ещё раз.',
                      )}
                </p>
              )}
              <details className="text-sm leading-6 text-muted">
                <summary className="flex min-h-11 cursor-pointer items-center text-wine underline underline-offset-4">
                  {tr('Купуялуулук жөнүндө', 'О конфиденциальности')}
                </summary>
                <p>
                  {tr(
                    'Жообуңузду той ээлери көрөт. Тилек жазсаңыз, ал текшерилгенден кийин атыңыз менен жарыяланышы мүмкүн.',
                    'Ответ увидят организаторы. Если вы оставите пожелание, после проверки его могут опубликовать вместе с вашим именем.',
                  )}
                </p>
              </details>
            </form>
          </>
        )}
      </div>
    </section>
  )
}

// Мягкая мелодия, если в wedding.json не указан свой файл музыки.
function createAmbient() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  const context = new AudioContextClass()
  const master = context.createGain()
  master.gain.setValueAtTime(0.0001, context.currentTime)
  master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 2.5)
  master.connect(context.destination)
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
  const timer = window.setInterval(playNote, 900)
  return () => {
    window.clearInterval(timer)
    void context.close()
  }
}

export default function Invitation({ wedding }: { wedding: Wedding }) {
  const [lang, setLang] = useState<Language>('ky')
  const [stage, setStage] = useState<'closed' | 'opening' | 'opened'>('closed')
  const [music, setMusic] = useState(false)
  const [auto, setAuto] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const ambient = useRef<(() => void) | null>(null)
  const heroTitle = useRef<HTMLHeadingElement>(null)
  const tr: Translate = (ky, ru) => (lang === 'ky' ? ky : ru)
  const t = wedding.texts[lang]
  const open = stage === 'opened'

  useEffect(() => {
    if (new URLSearchParams(location.search).get('lang') === 'ru') setLang('ru')
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => {
    if (open) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      heroTitle.current?.focus({ preventScroll: true })
      return
    }
    const last = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = last
    }
  }, [open])
  useEffect(() => {
    if (stage !== 'opening') return
    const timer = window.setTimeout(() => setStage('opened'), reducedMotion() ? 0 : 1900)
    return () => window.clearTimeout(timer)
  }, [stage])
  useEffect(() => () => ambient.current?.(), [])
  useEffect(() => {
    if (!auto) return
    let frame = 0
    let last = 0
    let remainder = 0
    const stop = () => setAuto(false)
    function step(now: number) {
      if (last) {
        remainder += Math.min(now - last, 60) * 0.048
        const px = Math.floor(remainder)
        if (px) {
          window.scrollBy({ top: px, behavior: 'instant' })
          remainder -= px
        }
      }
      last = now
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) stop()
      else frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
    }
  }, [auto])

  function playMusic() {
    if (wedding.musicUrl && audio.current) {
      audio.current.play().catch(() => setMusic(false))
      return
    }
    if (!ambient.current) ambient.current = createAmbient()
    setMusic(Boolean(ambient.current))
  }
  function stopMusic() {
    audio.current?.pause()
    ambient.current?.()
    ambient.current = null
    setMusic(false)
  }
  function openInvitation() {
    if (stage === 'opening') {
      setStage('opened')
      return
    }
    playMusic()
    setStage('opening')
  }
  function toggleScroll() {
    if (auto) {
      setAuto(false)
      return
    }
    if (reducedMotion()) {
      window.scrollBy({ top: window.innerHeight * 0.75, behavior: 'instant' })
      return
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2)
      window.scrollTo({ top: 0, behavior: 'instant' })
    setAuto(true)
  }

  return (
    <div className="min-h-screen bg-champagne font-letter text-letter" lang={lang}>
      {wedding.musicUrl && (
        <audio
          ref={audio}
          src={wedding.musicUrl}
          preload="none"
          loop
          onPlay={() => setMusic(true)}
          onPause={() => setMusic(false)}
        />
      )}

      {!open && (
        <div
          className={`envelope-stage velvet fixed inset-0 z-50 grid place-items-center ${stage === 'opening' ? 'is-open' : ''}`}
        >
          <button
            type="button"
            onClick={openInvitation}
            className="grid size-full cursor-pointer place-content-center justify-items-center gap-9 px-4 text-center text-gilt focus-visible:-outline-offset-8"
            aria-label={
              stage === 'opening'
                ? tr('Заставканы өткөрүп жиберүү', 'Пропустить заставку')
                : tr('Чакырууну ачуу', 'Открыть приглашение')
            }
          >
            <span className="grid gap-2">
              <span className="font-label text-[11px] tracking-[.22em] uppercase">
                {tr('Үйлөнүү тойго чакыруу', 'Приглашение на свадьбу')}
              </span>
              <span className="font-script text-[clamp(2.6rem,12vw,3.4rem)] leading-tight text-parchment">
                {tr('Сизге кат', 'Письмо для вас')}
              </span>
              <Divider className="mt-1 w-28 text-gilt" />
            </span>
            <span className="envelope" aria-hidden="true">
              <span className="envelope-back" />
              <span className="envelope-letter">
                <small className="font-label text-[10px] tracking-[.2em] uppercase text-muted">
                  {t.kicker}
                </small>
                <strong className="font-script text-[2rem] leading-none font-normal">
                  {wedding.groom} &amp; {wedding.bride}
                </strong>
                <small className="font-label text-xs tracking-[.12em] text-gold">
                  {wedding.dateLabel}
                </small>
              </span>
              <span className="envelope-front" />
              <span className="envelope-flap" />
              <span className="wax-seal">{wedding.initials}</span>
            </span>
            <span className="grid gap-1 [text-shadow:0_1px_8px_#28040c]">
              <span className="font-label text-[clamp(.85rem,3.6vw,.95rem)] tracking-[.17em] uppercase">
                {tr('Мөөрдү басыңыз', 'Нажмите на печать')}
              </span>
              <span className="text-xs text-[#ead6bd]">
                {tr('чакырууну ачуу үчүн', 'чтобы открыть приглашение')}
              </span>
            </span>
          </button>
        </div>
      )}

      <main
        inert={!open}
        className="mx-auto min-h-screen max-w-[30rem] overflow-clip bg-champagne shadow-[0_12px_60px_#4c0b181f]"
      >
        <header className="velvet relative isolate h-[max(41rem,100svh)] overflow-hidden border-b-2 border-[#c9a45c] text-center text-parchment">
          {!photoError && (
            <img
              src={wedding.photoUrl}
              alt=""
              loading="eager"
              fetchPriority="high"
              onError={() => setPhotoError(true)}
              className="absolute inset-0 -z-20 size-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(#28060e40,#28060e1a_30%,#28060e59_55%,#28060ecc)]"
          />
          <div
            className={`absolute inset-x-4 top-[46%] [text-shadow:0_0_19px_#28040cd9,0_1px_5px_#28040c] ${open ? 'motion-safe:animate-[invitation-rise_900ms_ease-out_both]' : ''}`}
          >
            <p className="mb-4 font-label text-sm tracking-[.2em] text-gilt uppercase">
              {t.kicker}
            </p>
            <h1
              ref={heroTitle}
              tabIndex={-1}
              className="grid justify-items-center font-script text-[clamp(3.3rem,16vw,4.4rem)] leading-none"
            >
              <span>{wedding.groom}</span>
              <span className="mt-1 mb-2 text-[.55em] leading-[.8] text-gilt">&amp;</span>
              <span>{wedding.bride}</span>
            </h1>
            <time
              dateTime={wedding.start.toISOString()}
              className="mt-4 block font-label text-[1.3rem] tracking-[.12em] text-gilt"
            >
              {wedding.dateLabel}
            </time>
          </div>
        </header>

        <section className="relative isolate overflow-hidden px-3 pt-12 pb-26">
          <div className="letter-plate mx-auto w-full max-w-[24rem] px-[11%] pt-[min(30vw,7.5rem)] pb-[min(20vw,5rem)] text-center">
            <Divider className="mb-6 w-32" />
            <h2 className={`${heading} text-[clamp(1.95rem,8.4vw,2.3rem)]`}>{t.greeting}</h2>
            <p className="mx-auto mt-4 max-w-[17rem] text-[clamp(1rem,4.2vw,1.12rem)] leading-[1.65]">
              {t.invite}
            </p>
            {wedding.hosts && (
              <>
                <p className={`${kicker} mt-7 tracking-[.07em]`}>{t.hostsLabel}</p>
                <p className="mt-1 font-script text-[clamp(2rem,9vw,2.4rem)] leading-tight text-wine">
                  {wedding.hosts}
                </p>
              </>
            )}
          </div>
          <Peonies />
        </section>

        <Calendar tr={tr} wedding={wedding} />
        <Countdown tr={tr} start={wedding.start} />
        <section aria-labelledby="venue-title" className="px-7 text-center">
          <Divider />
          <h2 id="venue-title" className={kicker}>
            {tr('Өтүүчү жер', 'Место проведения')}
          </h2>
          <p className={`${heading} mt-2`}>{wedding.venue}</p>
          <p className="mt-2 mb-6 text-[1.1rem]">{wedding.address}</p>
          {wedding.mapUrl && (
            <a
              href={wedding.mapUrl}
              target="_blank"
              rel="noreferrer"
              className={`${button} gap-2 text-wine hover:bg-wine hover:text-parchment`}
            >
              <Icon type="pin" />
              {tr('Картадан көрүү', 'Открыть на карте')}
            </a>
          )}
        </section>
        <Wishes tr={tr} lang={lang} active={open} wedding={wedding} />
        <Rsvp tr={tr} lang={lang} wedding={wedding} />

        <section className="velvet relative isolate mt-18 min-h-[340px] overflow-hidden px-5 pt-[22%] pb-15 text-center text-parchment sm:min-h-[457px]">
          {!photoError && (
            <img
              src={wedding.photoUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover object-[50%_70%]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(#f8f0e4,#4c0b1866_22%,#4c0b1880_60%,#4c0b18)]"
          />
          <p className="font-script text-[clamp(2.05rem,9.6vw,2.6rem)] leading-tight [text-shadow:0_1px_10px_#28040c]">
            {t.closing}
          </p>
          <p className="mt-2 font-script text-[clamp(2.3rem,10.4vw,2.9rem)] leading-tight [text-shadow:0_1px_10px_#28040c]">
            {wedding.groom} &amp; {wedding.bride}
          </p>
          <p className="absolute inset-x-8 bottom-[8%] font-label text-sm leading-6 tracking-[.1em] text-gilt uppercase">
            {t.closingNote}
          </p>
        </section>
        <footer className="bg-night px-5 pt-2 pb-7 text-center text-sm leading-6 text-[#ead6bd]">
          <div className="mx-auto mb-5 h-px w-12 bg-gilt/45" />
          <p>
            {wedding.groom} &amp; {wedding.bride} · {wedding.dateLabel}
          </p>
        </footer>
      </main>

      {open && (
        <>
          <div
            role="group"
            aria-label={tr('Тил', 'Язык')}
            className="fixed top-4 right-[max(1rem,calc(50%-14rem))] z-30 flex gap-0.5 rounded-full border border-line bg-parchment/95 p-[3px] text-wine shadow-[0_3px_12px_#4c0b1833]"
          >
            {(['ky', 'ru'] as const).map((code) => (
              <button
                type="button"
                key={code}
                lang={code}
                aria-label={code === 'ky' ? 'Кыргызча' : 'Русский'}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className={`min-h-11 min-w-11 cursor-pointer rounded-full px-2 text-xs font-bold tracking-wide ${lang === code ? 'bg-wine text-parchment ring-1 ring-[#c9a45c] ring-inset' : ''}`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="fixed right-[max(.75rem,calc(50%-14.25rem))] bottom-[max(.75rem,env(safe-area-inset-bottom))] z-30 flex flex-col gap-2">
            <button
              type="button"
              aria-label={tr('Автоматтык жылдыруу', 'Автопрокрутка')}
              aria-pressed={auto}
              onClick={toggleScroll}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#c9a45c] bg-wine text-parchment shadow-[0_3px_12px_#4c0b1833]"
            >
              <Icon type={auto ? 'pause' : 'scroll'} />
            </button>
            <button
              type="button"
              aria-label={tr('Музыка', 'Музыка')}
              aria-pressed={music}
              onClick={() => (music ? stopMusic() : playMusic())}
              className={`grid size-11 cursor-pointer place-items-center rounded-full border border-[#c9a45c] text-parchment shadow-[0_3px_12px_#4c0b1833] ${music ? 'bg-wine' : 'bg-night'}`}
            >
              <Icon type={music ? 'pause' : 'music'} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext
  }
}
