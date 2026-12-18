import { createContext, useContext, useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FaSun, FaMoon, FaDesktop } from 'react-icons/fa'
import { LuMail, LuFileText } from 'react-icons/lu'
import { useLocalizedData } from '@/hooks/useLocalizedData'
import { usePageViews } from '@/hooks/usePageViews'
import { navItems } from '@/site.config'
import { useSlot } from '../context'
import { DEFAULT_SECTIONS } from '../slots'
import type { HeroSlotProps } from '../slots'
import type { LayoutProps } from '../types'
import DynamicIcon from '@/components/DynamicIcon'
import { assetUrl } from './utils'
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/literata'
import './academic.css'

type Appearance = 'light' | 'dark' | 'system'
const AppearanceContext = createContext<{ appearance: Appearance; setAppearance: (value: Appearance) => void }>({ appearance: 'light', setAppearance: () => {} })

const profileMarks: Record<string, { light: string; dark?: string }> = {
  googleScholar: { light: 'scholar.png' },
  github: { light: 'github.svg', dark: 'github-white.svg' },
  linkedin: { light: 'linkedin.png', dark: 'linkedin-white.png' },
}

export function Profile({ avatar }: HeroSlotProps) {
  const { siteConfig, about } = useLocalizedData()
  const { appearance } = useContext(AppearanceContext)
  const darkMedia = appearance === 'system' ? '(prefers-color-scheme: dark)' : appearance === 'dark' ? 'all' : 'not all'
  return <section id="about" aria-labelledby="profile-title">
    <div className="academic-profile">
      <h1 id="profile-title">Hi, I’m {siteConfig.name.display}.</h1>
      <img className="academic-avatar" src={assetUrl(avatar.startsWith('/') || /^https?:/.test(avatar) ? avatar : `images/${avatar}`)} alt={siteConfig.name.display} width="160" height="160" />
      <div className="profile-intro" dangerouslySetInnerHTML={{ __html: about.journeyHtml ?? '' }} />
      <div className="academic-profile-links">
        {siteConfig.contact.email && <a href={`mailto:${siteConfig.contact.email}`}><LuMail aria-hidden="true" />{siteConfig.contact.email}</a>}
        {siteConfig.heroSocialIcons.map(item => {
          const href = (siteConfig.social as Record<string, string>)[item.platform]
          const mark = profileMarks[item.platform]
          return href ? <a key={item.platform} data-platform={item.platform} href={assetUrl(href)} target="_blank" rel="noreferrer">
            {mark ? <picture>
              {mark.dark && <source media={darkMedia} srcSet={assetUrl(`images/links/${mark.dark}`)} />}
              <img src={assetUrl(`images/links/${mark.light}`)} alt="" />
            </picture> : <DynamicIcon name={item.icon} aria-hidden="true" />}
            {item.label}
          </a> : null
        })}
        {siteConfig.social.cv && <a className="academic-cv" aria-label="CV (PDF)" href={assetUrl(siteConfig.social.cv)} target="_blank" rel="noreferrer"><LuFileText aria-hidden="true" />CV</a>}
      </div>
    </div>
    <picture>
      <source media={darkMedia} srcSet={assetUrl('images/pixel/pittsburgh-dark.svg')} />
      <img className="pittsburgh" alt="Pixel art of Pittsburgh’s golden bridge, riverboat and Cathedral of Learning" width="480" height="80" src={assetUrl('images/pixel/pittsburgh-light.svg')} />
    </picture>
  </section>
}

const pets = [
  ['golden', 'Golden Retriever'],
  ['tabby', 'Orange Tabby'],
  ['collie', 'Border Collie'],
  ['siamese', 'Siamese Cat'],
  ['husky', 'Husky'],
  ['calico', 'Calico Cat'],
  ['corgi', 'Corgi'],
  ['tuxedo', 'Tuxedo Cat'],
  ['beagle', 'Beagle'],
  ['cow-cat', 'Cow Cat'],
]

function PixelPet() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (paused || reduced) return
    const timer = window.setInterval(() => setIndex(i => (i + 1) % pets.length), 6000)
    return () => window.clearInterval(timer)
  }, [paused, reduced])
  const action = reduced ? 'Next pet' : paused ? 'Resume rotation' : 'Pause rotation'
  return <button type="button" className="pixel-pet" title={action} aria-label={`${pets[index][1]} · ${action}`}
    onClick={() => reduced ? setIndex((index + 1) % pets.length) : setPaused(!paused)}>
    {pets.map(([file], i) => <img key={file} src={assetUrl(`images/pixel/${file}.svg`)} alt="" hidden={index !== i} width="40" height="37" />)}
  </button>
}

export function Navigation() {
  const { t } = useTranslation()
  const { siteConfig } = useLocalizedData()
  return <header className="academic-header">
    <div className="academic-brand"><PixelPet /><NavLink to="/">{siteConfig.name.display}</NavLink></div>
    <nav aria-label={t('nav.navigation')}>
      {navItems.map(item => <NavLink key={item.path} to={item.path} end={item.path === '/'}>{t(item.labelKey)}</NavLink>)}
    </nav>
    <AppearanceSwitch />
  </header>
}

function AppearanceSwitch() {
  const { t } = useTranslation()
  const { appearance, setAppearance } = useContext(AppearanceContext)
  return <div className="academic-appearance" role="group" aria-label={t('academic.appearance')}>
    {([{ mode: 'light', Icon: FaSun }, { mode: 'dark', Icon: FaMoon }, { mode: 'system', Icon: FaDesktop }] as const).map(({ mode, Icon }) =>
      <button key={mode} type="button" aria-label={t(`academic.${mode}Mode`)} title={t(`academic.${mode}Mode`)} aria-pressed={appearance === mode} onClick={() => setAppearance(mode)}><Icon aria-hidden="true" /></button>)}
  </div>
}

export function Footer() {
  const { siteConfig } = useLocalizedData()
  return <footer className="academic-footer"><span>© {new Date().getFullYear()} {siteConfig.name.display}</span><span>{siteConfig.contact.address}</span><a href="#main-content">Back to top ↑</a></footer>
}

export default function Layout({ children }: LayoutProps) {
  const { pathname, hash } = useLocation()
  usePageViews(pathname)
  const { i18n, t } = useTranslation()
  const { siteConfig } = useLocalizedData()
  const Navbar = useSlot('navbar')
  const PageFooter = useSlot('footer')
  const sections: readonly string[] = siteConfig.sections ?? DEFAULT_SECTIONS
  useEffect(() => { void i18n.changeLanguage('en') }, [i18n])
  const [appearance, setAppearance] = useState<Appearance>(() => {
    try {
      const saved = localStorage.getItem('academic-appearance')
      return saved === 'dark' || saved === 'system' ? saved : 'light'
    } catch { return 'light' }
  })
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    try { localStorage.setItem('academic-appearance', appearance) } catch { /* Preference storage is optional. */ }
  }, [appearance])

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => {
    document.documentElement.lang = i18n.language
    const label = navItems.find(item => item.path === pathname.replace(/\/$/, ''))
    document.title = pathname === '/' || !label
      ? `${siteConfig.name.display}’s Desk · AI & Law`
      : `${siteConfig.name.display} · ${t(label.labelKey)}`
  }, [pathname, i18n.language, siteConfig.name.display, t])

  return <AppearanceContext.Provider value={{ appearance, setAppearance }}><div className="academic-site" data-appearance={appearance === 'system' ? (systemDark ? 'dark' : 'light') : appearance}>
    <a className="academic-skip" href="#main-content">{t('academic.skipToContent')}</a>
    <div className="academic-shell">
      <Navbar />
      <main id="main-content" tabIndex={-1}><div className="academic-page" key={pathname}>{children}</div></main>
      {sections.includes('footer') && <PageFooter />}
    </div>
  </div></AppearanceContext.Provider>
}
