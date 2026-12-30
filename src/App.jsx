import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, Check, Ellipsis, Fingerprint, GraduationCap, LayoutTemplate, Lightbulb, LockKeyhole, Mail, MapPin, Menu, MessageCircle, Palette, Pause, PenLine, PenTool, Phone, Play, Search, Share2, UserRound, X } from 'lucide-react'
import projects from './data/projects.json'
import './App.css'

gsap.registerPlugin(ScrollTrigger)
const Layers = LayoutTemplate

const navItems = [['Home', '/'], ['About', '/about'], ['Portfolio', '/portfolio'], ['Services', '/services'], ['Contact', '/contact']]
const CATEGORY_LABELS = { all: 'All', illustrations: 'Illustrations', 'character-illustrations': 'Character Illustrations', 'childrens-book-illustrations': "Children's Book Illustrations", 'poster-designs': 'Poster Designs', 'social-media-post-design': 'Social Media Post Designs' }
const PORTFOLIO_FILTERS = Object.entries(CATEGORY_LABELS).filter(([key]) => key !== 'all').map(([key, label]) => ({ key, label }))
const serviceItems = [
  { title: 'Digital Illustrations', label: 'Illustrations', slug: 'illustrations', category: 'illustrations', description: 'Transforming imagination into expressive and captivating visual experiences through artistic detail, colour and creative composition.', icon: Palette },
  { title: 'Character Illustrations', label: 'Character Illustrations', slug: 'character-illustrations', category: 'character-illustrations', description: 'Creating distinctive characters filled with personality, emotion, depth and visual storytelling.', icon: PenTool },
  { title: "Children's Book Illustrations", label: "Children's Book Illustrations", slug: 'childrens-book-illustrations', category: 'childrens-book-illustrations', description: 'Bringing magical stories to life through imaginative characters and enchanting illustrations for young readers.', icon: BookOpen },
  { title: 'Poster Designs', label: 'Poster Designs', slug: 'poster-designs', category: 'poster-designs', description: 'Creating eye-catching posters through bold typography, thoughtful composition and impactful visual communication.', icon: LayoutTemplate },
  { title: 'Social Media Post Design', label: 'Social Media Post Design', slug: 'social-media-post-design', category: 'social-media-post-design', description: 'Creative and visually engaging social media designs tailored to your brand, helping you communicate effectively and stand out across digital platforms.', icon: Share2 },
]
const categoryFor = (project) => project.category
const portfolioCategoryFor = (project) => CATEGORY_LABELS[categoryFor(project)] || 'Illustrations'
const serviceCategoryMatches = (project, serviceCategory) => categoryFor(project) === serviceCategory
const uniqueProjects = (items) => [...new Map(items.map((project) => [project.image, project])).values()]
const allProjects = uniqueProjects(projects)
const projectsForCategory = (project) => allProjects.filter((item) => categoryFor(item) === categoryFor(project))
const homepageFeaturedProjectTitles = ['Gara Yakinni', 'Lost in Melody', 'Burger Blast', 'ELLE Fashion Editorial']
const homepageFeaturedProjects = homepageFeaturedProjectTitles.map((title) => allProjects.find((project) => project.title === title)).filter(Boolean)
const projectDescription = (project) => project.description || `Original ${portfolioCategoryFor(project).toLowerCase()} artwork from AMALKI's portfolio collection.`
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const projectPath = (project) => `/portfolio/${slugify(project.title)}`
const projectBySlug = (slug) => allProjects.find((project) => slugify(project.title) === slug) || (slug === 'silver-haired-elf' ? allProjects.find((project) => project.title === 'Frieren Fan Art') : undefined)
const serviceBySlug = (slug) => serviceItems.find((service) => service.slug === slug)

function parseRoute(pathname) { const path = pathname.replace(/\/+$/, '') || '/'; if (path.startsWith('/portfolio/')) return { name: 'project', slug: path.slice('/portfolio/'.length) }; if (path.startsWith('/services/')) return { name: 'service', slug: path.slice('/services/'.length) }; if (path === '/') return { name: 'home' }; if (path === '/about') return { name: 'about' }; if (path === '/portfolio') return { name: 'portfolio' }; if (path === '/services') return { name: 'services' }; if (path === '/contact') return { name: 'contact' }; return { name: 'not-found' } }
function scrollWindowTo(top) { const rootStyle = document.documentElement.style; const previousBehavior = rootStyle.scrollBehavior; rootStyle.scrollBehavior = 'auto'; window.scrollTo({ top, behavior: 'auto' }); window.requestAnimationFrame(() => { window.scrollTo({ top, behavior: 'auto' }); rootStyle.scrollBehavior = previousBehavior }) }

function useRouter() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname))
  useEffect(() => {
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    if (!window.history.state?.route) window.history.replaceState({ ...window.history.state, route: currentUrl, scrollY: window.scrollY }, '', currentUrl)
    let scrollFrame = 0
    const saveScroll = () => {
      if (scrollFrame) return
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0
        const url = `${window.location.pathname}${window.location.search}${window.location.hash}`
        window.history.replaceState({ ...window.history.state, route: url, scrollY: window.scrollY }, '', url)
      })
    }
    const handlePopState = (event) => {
      const to = `${window.location.pathname}${window.location.search}${window.location.hash}`
      window.dispatchEvent(new CustomEvent('amalki:history-navigation'))
      window.dispatchEvent(new CustomEvent('amalki:route-transition', { detail: { to, navigation: to.startsWith('/portfolio/') ? 'project-detail' : 'history' } }))
      setRoute(parseRoute(window.location.pathname))
      const scrollY = Number.isFinite(event.state?.scrollY) ? event.state.scrollY : 0
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => scrollWindowTo(scrollY)))
    }
    window.addEventListener('scroll', saveScroll, { passive: true })
    window.addEventListener('popstate', handlePopState)
    return () => { if (scrollFrame) window.cancelAnimationFrame(scrollFrame); window.removeEventListener('scroll', saveScroll); window.removeEventListener('popstate', handlePopState); window.history.scrollRestoration = previousRestoration }
  }, [])
  const navigate = useCallback((to) => {
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (to === current) return
    window.dispatchEvent(new CustomEvent('amalki:route-transition', { detail: { to, navigation: to.startsWith('/portfolio/') ? 'project-detail' : 'internal' } }))
    window.history.replaceState({ ...window.history.state, route: current, scrollY: window.scrollY }, '', current)
    window.history.pushState({ from: current, route: to, scrollY: 0 }, '', to)
    setRoute(parseRoute(new URL(to, window.location.origin).pathname))
    scrollWindowTo(0)
  }, [])
  return { route, navigate }
}

function Link({ to, children, className = '', onClick, ...props }) { const handleClick = (event) => { onClick?.(event); if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); window.dispatchEvent(new CustomEvent('amalki:navigate', { detail: to })) }; return <a href={to} className={className} onClick={handleClick} {...props}>{children}</a> }
function RouterBridge({ navigate }) { useEffect(() => { const handleNavigate = (event) => navigate(event.detail); window.addEventListener('amalki:navigate', handleNavigate); return () => window.removeEventListener('amalki:navigate', handleNavigate) }, [navigate]); return null }
function isInternalPath(path) { return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') }
function getInternalBackTarget(fallback) { const from = window.history.state?.from; return isInternalPath(from) ? from : fallback }
function backLabel(target) { if (target === '/') return 'Back to Home'; if (target.startsWith('/services/')) return 'Back to Service'; if (target.startsWith('/services')) return 'Back to Services'; if (target.startsWith('/portfolio')) return 'Back to Portfolio'; return 'Back' }
function BackLink({ fallback, className = '' }) { const target = getInternalBackTarget(fallback); const hasInternalHistory = isInternalPath(window.history.state?.from); const handleClick = (event) => { event.preventDefault(); if (hasInternalHistory) window.history.back(); else window.dispatchEvent(new CustomEvent('amalki:navigate', { detail: fallback })) }; return <a className={className} href={target} onClick={handleClick}><ArrowLeft size={16} /> {backLabel(target)}</a> }

function Background() {
  const videoRef = useRef(null)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    let idleHandle; let frame = 0; let visible = true; let hidden = document.hidden; let availableTravel = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePosition = () => { if (frame) return; frame = window.requestAnimationFrame(() => { frame = 0; const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); gsap.set(video, { y: -availableTravel * Math.min(1, Math.max(0, window.scrollY / range)), force3D: true }) }) }
    const updateTravel = () => { const ratio = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 9 / 16; const width = Math.max(window.innerWidth, window.innerHeight * ratio); availableTravel = Math.max(0, width / ratio - window.innerHeight); updatePosition() }
    const syncPlayback = () => { if (hidden || !visible || reducedMotion.matches) video.pause(); else video.play().catch(() => {}) }
    const startVideo = () => { if (!video.src) { video.src = video.dataset.src; video.load() }; syncPlayback() }
    const visibility = () => { hidden = document.hidden; syncPlayback() }; const motion = () => { syncPlayback(); updatePosition() }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncPlayback() }, { threshold: 0 })
    video.addEventListener('loadedmetadata', updateTravel); window.addEventListener('resize', updateTravel, { passive: true }); window.addEventListener('scroll', updatePosition, { passive: true }); document.addEventListener('visibilitychange', visibility); reducedMotion.addEventListener('change', motion); observer.observe(video); updateTravel()
    const runWhenIdle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 0)); idleHandle = runWhenIdle(startVideo, { timeout: 1200 })
    return () => { if (window.cancelIdleCallback && idleHandle) window.cancelIdleCallback(idleHandle); else window.clearTimeout(idleHandle); if (frame) window.cancelAnimationFrame(frame); video.removeEventListener('loadedmetadata', updateTravel); window.removeEventListener('resize', updateTravel); window.removeEventListener('scroll', updatePosition); document.removeEventListener('visibilitychange', visibility); reducedMotion.removeEventListener('change', motion); observer.disconnect() }
  }, [])
  return <><div className="background-video-layer" aria-hidden="true"><video ref={videoRef} className="background-video" data-src="/videos/portfolio-background.mp4" poster="/images/portfolio-poster.jpg" autoPlay loop muted playsInline preload="metadata" /><div className="background-video-overlay" /></div><div className="ambient" aria-hidden="true"><div className="ambient-orb ambient-orb-one" /><div className="ambient-orb ambient-orb-two" /><div className="ambient-grid" /></div></>
}

function Header({ routeName }) {
  const [open, setOpen] = useState(false)
  const active = routeName === 'project' ? 'portfolio' : ['service', 'services'].includes(routeName) ? 'services' : routeName
  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])
  return <header className={`site-nav ${open ? 'is-open' : ''}`}><Link className="brand-lockup" to="/" aria-label="AMALKI home"><img src="/images/logo.png" alt="AMALKI" decoding="async" /></Link><nav className="desktop-nav" aria-label="Primary navigation">{navItems.map(([label, path]) => <Link key={path} className={active === parseRoute(path).name ? 'active' : ''} aria-current={active === parseRoute(path).name ? 'page' : undefined} to={path}>{label}</Link>)}</nav><Link className="nav-cta" to="/contact">Let's connect <ArrowUpRight size={15} /></Link><button className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((current) => !current)}>{open ? <X /> : <Menu />}</button>{open && <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">{navItems.map(([label, path]) => <Link key={path} to={path} aria-current={active === parseRoute(path).name ? 'page' : undefined} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={15} /></Link>)}</nav>}</header>
}
function Footer() { return <footer className="footer"><div className="footer-brand"><Link to="/"><img src="/images/logo.png" alt="AMALKI" decoding="async" /></Link><span>Design Beyond the Ordinary<br /><small>Graphic Designer & Digital Illustrator</small></span></div><nav className="footer-nav" aria-label="Footer navigation">{navItems.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}</nav><div className="footer-contact-links"><a href="mailto:nayanatharaamalki99@gmail.com" aria-label="Email Amalki"><Mail size={16} /></a><a href="https://wa.me/94761195709" target="_blank" rel="noreferrer" aria-label="WhatsApp Amalki"><WhatsAppMark size={16} /></a><a href="tel:+94761195709" aria-label="Call Amalki"><Phone size={16} /></a></div><p>© {new Date().getFullYear()} AMALKI. All rights reserved.</p></footer> }

function usePageMeta(route) {
  useEffect(() => {
    const SITE_URL = 'https://amalki.live'
    const project = route.name === 'project' ? projectBySlug(route.slug) : null
    const service = route.name === 'service' ? serviceBySlug(route.slug) : null
    const titles = { home: 'Amalki Nayanathara | Graphic Designer & Digital Illustrator', about: 'About | Amalki Nayanathara', portfolio: 'Portfolio | Amalki Nayanathara', services: 'Services | Amalki Nayanathara', service: `${service?.label || 'Service'} | Amalki Nayanathara`, contact: 'Contact | Amalki Nayanathara', 'not-found': 'Page Not Found | Amalki Nayanathara' }
    const descriptions = {
      home: 'Explore the creative portfolio of Amalki Nayanathara, a Sri Lankan graphic designer and digital illustrator creating expressive visuals through thoughtful design and meaningful storytelling.',
      about: 'Meet Amalki Nayanathara, a Sri Lankan graphic designer and digital illustrator with a thoughtful, expressive approach to visual storytelling.',
      portfolio: 'Explore illustrations, character art, children’s book illustrations, poster designs and social media post designs by Amalki Nayanathara.',
      services: 'Explore illustration, character illustration, children’s book illustration, poster design and social media design services by Amalki Nayanathara.',
      contact: 'Get in touch with Amalki Nayanathara to discuss an illustration or graphic design project.',
    }
    const title = project ? `${project.title} | Amalki Nayanathara` : (titles[route.name] || titles['not-found'])
    const description = project ? projectDescription(project) : service?.description || descriptions[route.name] || 'Explore the creative portfolio of Amalki Nayanathara.'
    const canonicalPath = project ? `/portfolio/${route.slug}` : service ? `/services/${route.slug}` : route.name === 'home' ? '/' : route.name === 'not-found' ? '/404' : `/${route.name}`
    const canonicalUrl = `${SITE_URL}${canonicalPath}`
    const imageUrl = project ? `${SITE_URL}${project.image}` : `${SITE_URL}/images/profile.jpg`
    const setMeta = (selector, attribute, content) => {
      let element = document.head.querySelector(selector)
      if (!element) { element = document.createElement('meta'); document.head.appendChild(element) }
      element.setAttribute(attribute, content)
    }
    document.title = title
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[name="robots"]', 'content', route.name === 'not-found' ? 'noindex, nofollow' : 'index, follow')
    setMeta('meta[property="og:title"]', 'content', title)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[property="og:type"]', 'content', project ? 'article' : 'website')
    setMeta('meta[property="og:url"]', 'content', canonicalUrl)
    setMeta('meta[property="og:image"]', 'content', imageUrl)
    setMeta('meta[property="og:image:alt"]', 'content', project?.alt || title)
    setMeta('meta[name="twitter:title"]', 'content', title)
    setMeta('meta[name="twitter:description"]', 'content', description)
    setMeta('meta[name="twitter:image"]', 'content', imageUrl)
    setMeta('meta[name="twitter:image:alt"]', 'content', project?.alt || title)
    const canonical = document.head.querySelector('link[rel="canonical"]') || document.head.appendChild(document.createElement('link'))
    canonical.setAttribute('rel', 'canonical')
    canonical.setAttribute('href', canonicalUrl)
    const graph = [{ '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Amalki Nayanathara', jobTitle: 'Graphic Designer & Digital Illustrator', address: { '@type': 'PostalAddress', addressCountry: 'LK' }, email: 'mailto:nayanatharaamalki99@gmail.com', telephone: '+94761195709' }, { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'AMALKI Portfolio', publisher: { '@id': `${SITE_URL}/#person` } }]
    if (project) graph.push({ '@type': 'CreativeWork', '@id': `${canonicalUrl}#creativework`, name: project.title, description, image: imageUrl, url: canonicalUrl, genre: portfolioCategoryFor(project), creator: { '@id': `${SITE_URL}/#person` } })
    if (project || service) graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` }, { '@type': 'ListItem', position: 2, name: project ? 'Portfolio' : 'Services', item: `${SITE_URL}/${project ? 'portfolio' : 'services'}` }, { '@type': 'ListItem', position: 3, name: project?.title || service.label, item: canonicalUrl }] })
    const structuredData = document.getElementById('structured-data') || document.head.appendChild(document.createElement('script'))
    structuredData.id = 'structured-data'
    structuredData.type = 'application/ld+json'
    structuredData.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  }, [route])
}
function Reveal({ children, className = '' }) { return <div className={`reveal ${className}`}>{children}</div> }
function SectionHeading({ title, copy }) { return <div className="section-heading reveal"><h2>{title}</h2>{copy && <p className="section-copy">{copy}</p>}</div> }
function usePageAnimations(route) {
  useEffect(() => {
    const elements = [...document.querySelectorAll('.reveal')]
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!elements.length || reducedMotion || !('IntersectionObserver' in window)) return undefined
    const root = document.documentElement
    let fallbackTimer
    elements.forEach((element, index) => element.style.setProperty('--reveal-delay', `${Math.min(index * 35, 210)}ms`))
    root.classList.add('reveal-ready')
    const reveal = (element) => {
      element.classList.add('is-visible')
      observer.unobserve(element)
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) reveal(entry.target) })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    elements.forEach((element) => observer.observe(element))
    fallbackTimer = window.setTimeout(() => elements.forEach((element) => element.classList.add('is-visible')), 1400)
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      observer.disconnect()
      window.clearTimeout(fallbackTimer)
      elements.forEach((element) => { element.classList.remove('is-visible'); element.style.removeProperty('--reveal-delay') })
      root.classList.remove('reveal-ready')
    }
  }, [route])
}

const ProjectCard = memo(function ProjectCard({ project, eager = false, className = '', onProjectOpen, ariaHidden = false }) { const handleClick = (event) => { if (!onProjectOpen) return; event.preventDefault(); event.currentTarget.focus({ preventScroll: true }); onProjectOpen(project) }; const preventMouseFocusScroll = (event) => { if (event.button === 0) event.preventDefault() }; return <Link className={`editorial-project-card ${className}`} to={projectPath(project)} onClick={handleClick} onMouseDown={preventMouseFocusScroll} aria-hidden={ariaHidden || undefined} tabIndex={ariaHidden ? -1 : undefined}><div className="editorial-project-image"><img src={project.image} alt={ariaHidden ? '' : project.alt || `${project.title} — ${portfolioCategoryFor(project)}`} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" /></div><div className="editorial-project-meta"><span>{portfolioCategoryFor(project)}</span><strong>{project.title}</strong><ArrowUpRight size={16} /></div></Link> })
function ProjectGrid({ items, className = '', eagerFirst = true, onProjectOpen }) { return <div className={`editorial-project-grid ${className}`}>{items.map((project, index) => <ProjectCard key={project.image} project={project} eager={eagerFirst && index < 2} onProjectOpen={onProjectOpen} />)}</div> }

const projectDetailFields = (project) => [{ label: 'Designer', value: project.designer || project.artist || 'Amalki Nayanathara' }, { label: 'Design style', value: project.designStyle || project.style }, { label: 'Software used', value: project.software || project.softwareUsed }, { label: 'Project date', value: project.projectDate || project.date }, { label: 'Project type', value: portfolioCategoryFor(project) }].filter(({ value }) => value !== undefined && value !== null && String(value).trim())
function ArtworkLightbox({ project, collection = allProjects, onClose, onChange }) {
  const dialogRef = useRef(null)
  const contentRef = useRef(null)
  const closeRef = useRef(null)
  const previousFocusRef = useRef(null)
  const scrollPositionRef = useRef(0)
  const gestureRef = useRef({ pointers: new Map(), startX: 0, startY: 0, startZoom: 1, distance: 0 })
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const currentIndex = project ? collection.findIndex((item) => item.image === project.image) : -1
  const categoryProjects = project ? projectsForCategory(project) : []
  const relatedProjects = project ? categoryProjects.filter((item) => item.image !== project.image) : []
  const canNavigate = collection.length > 1 && currentIndex >= 0
  const projectImage = project?.image
  const isOpen = Boolean(project)
  const changeDisplayedProject = useCallback((nextProject) => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
    onChange(nextProject)
  }, [onChange])
  const move = useCallback((direction) => {
    if (!project) return
    const nextIndex = ((currentIndex + direction) % collection.length + collection.length) % collection.length
    changeDisplayedProject(collection[nextIndex])
  }, [changeDisplayedProject, collection, currentIndex, project])
  const moveRef = useRef(move)
  useEffect(() => { moveRef.current = move }, [move])
  useEffect(() => {
    if (!projectImage) return
    window.requestAnimationFrame(() => contentRef.current?.scrollTo({ top: 0, behavior: 'auto' }))
  }, [projectImage])
  useEffect(() => {
    if (!isOpen) return undefined
    previousFocusRef.current = document.activeElement
    scrollPositionRef.current = window.scrollY
    const bodyStyle = document.body.style
    const rootStyle = document.documentElement.style
    const previousBodyStyle = { overflow: bodyStyle.overflow, position: bodyStyle.position, top: bodyStyle.top, width: bodyStyle.width, paddingRight: bodyStyle.paddingRight }
    const previousRootScrollBehavior = rootStyle.scrollBehavior
    bodyStyle.overflow = 'hidden'
    bodyStyle.position = 'fixed'
    bodyStyle.top = '-' + scrollPositionRef.current + 'px'
    bodyStyle.width = '100%'
    rootStyle.scrollBehavior = 'auto'
    const focusClose = window.requestAnimationFrame(() => {
      closeRef.current?.focus()
      contentRef.current?.scrollTo({ top: 0, behavior: 'auto' })
    })
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        moveRef.current(-1)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        moveRef.current(1)
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = [...dialogRef.current.querySelectorAll('button, a, [tabindex]:not([tabindex="-1"])')].filter((element) => !element.hasAttribute('disabled'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('amalki:history-navigation', onClose)
    return () => {
      window.cancelAnimationFrame(focusClose)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('amalki:history-navigation', onClose)
      bodyStyle.overflow = previousBodyStyle.overflow
      bodyStyle.position = previousBodyStyle.position
      bodyStyle.top = previousBodyStyle.top
      bodyStyle.width = previousBodyStyle.width
      bodyStyle.paddingRight = previousBodyStyle.paddingRight
      if (previousFocusRef.current instanceof HTMLElement) previousFocusRef.current.focus({ preventScroll: true })
      const restoreScroll = () => {
        rootStyle.scrollBehavior = 'auto'
        document.documentElement.scrollTop = scrollPositionRef.current
        document.body.scrollTop = scrollPositionRef.current
        window.scrollTo({ top: scrollPositionRef.current, behavior: 'auto' })
      }
      restoreScroll()
      window.requestAnimationFrame(() => {
        restoreScroll()
        window.setTimeout(() => {
          restoreScroll()
          rootStyle.scrollBehavior = previousRootScrollBehavior
        }, 120)
      })
    }
  }, [onClose, isOpen])
  if (!project) return null
  const category = portfolioCategoryFor(project)
  const details = projectDetailFields(project)
  const onPointerDown = (event) => {
    const pointers = gestureRef.current.pointers
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (zoom > 1 || pointers.size > 1) event.currentTarget.setPointerCapture?.(event.pointerId)
    if (pointers.size === 1) {
      gestureRef.current.startX = event.clientX
      gestureRef.current.startY = event.clientY
      gestureRef.current.startZoom = zoom
    } else if (pointers.size === 2) {
      const values = [...pointers.values()]
      gestureRef.current.distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y)
      gestureRef.current.startZoom = zoom
    }
  }
  const onPointerMove = (event) => {
    const pointers = gestureRef.current.pointers
    if (!pointers.has(event.pointerId)) return
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.size === 2) {
      const values = [...pointers.values()]
      const distance = Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y)
      if (gestureRef.current.distance) setZoom(Math.min(3, Math.max(1, gestureRef.current.startZoom * distance / gestureRef.current.distance)))
      return
    }
    if (zoom > 1) setPan({ x: event.clientX - gestureRef.current.startX, y: event.clientY - gestureRef.current.startY })
  }
  const onPointerUp = (event) => {
    const pointers = gestureRef.current.pointers
    const wasMultiTouch = pointers.size > 1
    pointers.delete(event.pointerId)
    const horizontalDistance = Math.abs(event.clientX - gestureRef.current.startX)
    const verticalDistance = Math.abs(event.clientY - gestureRef.current.startY)
    if (zoom === 1 && !wasMultiTouch && horizontalDistance > 60 && horizontalDistance > verticalDistance) move(event.clientX < gestureRef.current.startX ? 1 : -1)
    if (!pointers.size) gestureRef.current.distance = 0
  }
  const onPointerCancel = (event) => {
    const pointers = gestureRef.current.pointers
    pointers.delete(event.pointerId)
    if (!pointers.size) gestureRef.current.distance = 0
  }
  const onDoubleClick = () => {
    setZoom((value) => value > 1 ? 1 : 2)
    if (zoom > 1) setPan({ x: 0, y: 0 })
  }
  const onWheel = (event) => {
    if (!event.ctrlKey && event.deltaY === 0) return
    event.preventDefault()
    setZoom((value) => Math.min(3, Math.max(1, value - event.deltaY * .002)))
  }
  return <div className="artwork-lightbox-backdrop" role="presentation" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="artwork-lightbox" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="artwork-lightbox-title" aria-describedby="artwork-lightbox-description">
      <header className="artwork-lightbox-header">
        <button className="artwork-lightbox-close" ref={closeRef} type="button" onClick={onClose} aria-label="Close artwork preview"><X size={20} /></button>
      </header>
      <div className="artwork-lightbox-content" ref={contentRef}>
        <div className="artwork-lightbox-info">
          <p className="eyebrow">{category}</p>
          <h2 id="artwork-lightbox-title">{project.title}</h2>
          <p id="artwork-lightbox-description">{projectDescription(project)}</p>
          {details.map(({ label, value }) => <p className="artwork-lightbox-detail" key={label}><strong>{label}</strong><span>{value}</span></p>)}
          <Link className="button button-primary artwork-lightbox-view-project" to={projectPath(project)} onClick={onClose}>View Project <ArrowUpRight size={16} /></Link>
        </div>
        <div className={'artwork-lightbox-media' + (zoom > 1 ? ' is-zoomed' : '')} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel} onDoubleClick={onDoubleClick} onWheel={onWheel}>
          <img src={project.image} alt={project.alt || project.title + ' — ' + category} loading="eager" fetchPriority="high" decoding="async" style={{ transform: 'translate(' + pan.x + 'px, ' + pan.y + 'px) scale(' + zoom + ')' }} />
        </div>
        {relatedProjects.length > 0 && <section className="artwork-lightbox-related" aria-labelledby="artwork-lightbox-related-title">
          <div className="artwork-lightbox-related-heading">
            <p className="eyebrow">Category collection</p>
            <h3 id="artwork-lightbox-related-title">Related Projects</h3>
          </div>
          <div className="artwork-lightbox-related-grid">
            {relatedProjects.map((item) => <Link className="editorial-project-card artwork-lightbox-related-card" key={item.image} to={projectPath(item)} onClick={(event) => { event.preventDefault(); changeDisplayedProject(item) }} aria-label={`View ${item.title}`}><span className="artwork-lightbox-related-image"><img src={item.image} alt={item.alt || `${item.title} — ${portfolioCategoryFor(item)}`} loading="lazy" decoding="async" /></span><span className="artwork-lightbox-related-title">{item.title}</span></Link>)}
          </div>
        </section>}
      </div>
      {collection.length > 1 && <nav className="artwork-lightbox-footer" aria-label="Artwork navigation">
        <button className="artwork-lightbox-nav" type="button" onClick={() => move(-1)} disabled={!canNavigate} aria-label="Previous artwork"><ArrowLeft size={18} /><span>Previous</span></button>
        <span className="artwork-lightbox-counter" aria-live="polite">{currentIndex + 1} / {collection.length}</span>
        <button className="artwork-lightbox-nav" type="button" onClick={() => move(1)} disabled={!canNavigate} aria-label="Next artwork"><span>Next</span><ArrowRight size={18} /></button>
      </nav>}
    </div>
  </div>
}

function PortfolioCoverHero({ onProjectOpen }) {
  const coverRef = useRef(null); const coverProjects = ['Gara Yakinni', 'Warrior Queen', 'Mermaid Queen', 'Golden Empress'].map((title) => allProjects.find((project) => project.title === title))
  useEffect(() => { const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)'); if (mediaQuery.matches) return undefined; const context = gsap.context(() => { const timeline = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } }); gsap.utils.toArray('.portfolio-cover-panel').forEach((panel, index) => { const start = index * .18; timeline.to(panel, { y: -5, duration: .72 }, start).to(panel, { y: 0, duration: .72 }, start + 1.5) }); gsap.utils.toArray('.portfolio-cover-panel-image').forEach((image, index) => { const start = index * .18; timeline.to(image, { scale: 1.018, duration: .72 }, start).to(image, { scale: 1, duration: .72 }, start + 1.5) }); return () => timeline.kill() }, coverRef); return () => context.revert() }, [])
  return <section ref={coverRef} className="portfolio-cover section-shell"><div className="portfolio-cover-layout"><div className="portfolio-cover-panels" aria-label="Featured AMALKI artworks">{coverProjects.map((project, index) => <Link className="portfolio-cover-panel" key={project.title} to={projectPath(project)} onClick={(event) => { event.preventDefault(); onProjectOpen(project, allProjects.filter((item) => categoryFor(item) === categoryFor(project))) }} onMouseDown={(event) => { if (event.button === 0) event.preventDefault() }} aria-label={`View ${project.title}`}><span className="portfolio-cover-panel-image"><img src={project.image} alt={project.title} width="1024" height="1280" fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" /></span><span className="portfolio-cover-panel-info"><small>{portfolioCategoryFor(project)}</small><strong>{project.title}</strong><span>View Project <ArrowUpRight size={14} /></span></span></Link>)}</div><div className="portfolio-cover-copy"><h1 aria-label="PORTFOLIO 2026"><span className="portfolio-cover-title-word" aria-hidden="true">PORTFOLIO</span> <em className="portfolio-cover-year">2026</em></h1><p className="portfolio-cover-byline">BY <strong>AMALKI NAYANATHARA</strong></p><div className="portfolio-cover-rule" /><p className="portfolio-cover-roles"><span>Graphic Designer</span><span>Digital Illustrator</span></p><p className="portfolio-cover-tagline">Design Beyond the Ordinary.</p><div className="portfolio-cover-contact-links"><a href="mailto:nayanatharaamalki99@gmail.com" aria-label="Email Amalki"><Mail size={17} /><span>Email</span></a><a href="https://wa.me/94761195709" target="_blank" rel="noreferrer" aria-label="Message Amalki on WhatsApp"><WhatsAppMark size={17} /><span>WhatsApp</span></a><a href="tel:+94761195709" aria-label="Call Amalki"><Phone size={17} /><span>Call</span></a></div></div></div></section>
}

function HomePage({ onProjectOpen }) { return <div className="home-page"><PortfolioCoverHero onProjectOpen={onProjectOpen} /><section className="home-introduction section-shell"><Reveal><h2>Design Beyond the <em>Ordinary.</em></h2><p>I’m a Sri Lankan graphic designer and digital illustrator creating expressive visuals through thoughtful design, imaginative characters and meaningful storytelling.</p><Link className="button button-ghost" to="/about">Discover my approach <ArrowUpRight size={16} /></Link></Reveal></section><CreativePhilosophy /><ServicesPreview onProjectOpen={onProjectOpen} /><CreativeProcess /><section className="home-cta section-shell"><Reveal><h2>Let's Create <em>Something Extraordinary.</em></h2><Link className="button button-primary" to="/contact">Start a conversation <ArrowUpRight size={16} /></Link></Reveal></section></div> }
function CreativePhilosophy() { const principles = [{ title: 'Imagination', copy: 'Beyond conventional ideas.', icon: Lightbulb }, { title: 'Expression', copy: 'Meaningful visual storytelling.', icon: MessageCircle }, { title: 'Individuality', copy: 'Distinctive creative identity.', icon: Fingerprint }]; return <section className="creative-philosophy section-shell"><SectionHeading title={<>Every Design Begins with <em>a Story.</em></>} copy="I believe design is more than aesthetics. It's a way to communicate emotions, transform ideas into meaningful visuals, and create lasting connections. My approach blends imagination, thoughtful composition, and attention to detail." /><div className="creative-principles">{principles.map(({ title, copy, icon: Icon }, index) => <Reveal className="creative-principle" key={title}><span className="creative-principle-index">0{index + 1}</span><Icon size={24} strokeWidth={1.5} /><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></section> }
function CreativeProcess() { const stages = [{ title: 'Discovery', copy: 'Understanding the vision, purpose and creative direction.', icon: Search }, { title: 'Concept Development', copy: 'Exploring ideas, visual styles and artistic possibilities.', icon: Lightbulb }, { title: 'Design & Refinement', copy: 'Transforming concepts into carefully crafted visual experiences.', icon: PenTool }, { title: 'Final Delivery', copy: 'Delivering polished, purposeful and visually distinctive work.', icon: Check }]; return <section className="creative-process section-shell"><SectionHeading title={<>From Imagination to <em>Creation.</em></>} copy="A thoughtful approach to bringing ideas to life." /><div className="creative-process-track">{stages.map(({ title, copy, icon: Icon }, index) => <Reveal className="creative-stage" key={title}><span className="creative-stage-index">0{index + 1}</span><span className="creative-stage-icon"><Icon size={21} strokeWidth={1.5} /></span><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></section> }
function ServicesPreview({ onProjectOpen }) { return <section className="home-services section-shell"><SectionHeading title={<>Designed with <em>intention.</em></>} copy="Thoughtful design, distinctive illustrations and meaningful visual expression." /><div className="home-featured-projects" aria-label="Featured projects by category">{homepageFeaturedProjects.map((project) => <Link className="home-featured-project" key={project.title} to={projectPath(project)} onClick={(event) => { event.preventDefault(); event.currentTarget.focus({ preventScroll: true }); onProjectOpen(project) }} onMouseDown={(event) => { if (event.button === 0) event.preventDefault() }} aria-label={`View ${project.title}`}><span className="home-featured-project-image"><img src={project.image} alt={`${project.title} — ${portfolioCategoryFor(project)}`} loading="lazy" decoding="async" /></span><span className="home-featured-project-meta"><small>{portfolioCategoryFor(project)}</small><strong>{project.title}</strong></span></Link>)}</div><Link className="button button-ghost home-featured-more" to="/portfolio">See more <ArrowUpRight size={16} /></Link><div className="home-service-grid">{serviceItems.map(({ title, label, description, icon: Icon, slug }, index) => <Link className="home-service-card" key={title} to={`/services/${slug}`}><span className="home-service-number">0{index + 1}</span><Icon size={22} /><h3>{label}</h3><p>{description}</p><ArrowUpRight size={17} /></Link>)}</div></section> }

function AboutPage() { return <section className="about-page"><section className="about-profile-intro section-shell"><Reveal className="about-profile-column"><div className="about-profile-frame"><img src="/images/amalki-profile-img.webp" alt="Amalki Nayanathara" decoding="async" /></div></Reveal><Reveal className="about-intro-content"><h1>Hi, I'm <em>Amalki Nayanathara.</em></h1><p className="about-designation">Graphic Designer & Digital Illustrator</p><div className="about-biography"><p>I'm a passionate graphic designer and digital illustrator based in Sri Lanka, with three years of creative experience. I bring imagination to life through expressive visuals, thoughtful compositions and a distinctive artistic perspective.</p><p>With a strong appreciation for creativity and attention to detail, I approach every design with curiosity, purpose and a commitment to visual excellence.</p></div><div className="about-professional-row"><span><GraduationCap size={17} /><strong>3 Years</strong> of Creative Experience</span><span><BriefcaseBusiness size={17} />Degree Holder</span><span><MapPin size={17} />Based in Sri Lanka</span></div></Reveal></section><section className="about-approach-minimal section-shell"><Reveal className="about-approach-minimal-heading"><h2>My Creative <em>Approach.</em></h2></Reveal><div className="about-approach-minimal-copy"><Reveal><p>I believe meaningful design begins with imagination and grows through thoughtful exploration. My approach combines artistic intuition, visual balance and creative storytelling to produce work that feels authentic, expressive and memorable.</p></Reveal><Reveal><p>I continuously explore new artistic techniques and visual perspectives, allowing my creativity to evolve while maintaining my individual artistic identity.</p></Reveal></div></section><ToolkitSection /><section className="about-contact-cta section-shell"><Reveal><h2>Let's Create <em>Something Extraordinary.</em></h2><Link className="button button-primary" to="/contact">Start a conversation <ArrowUpRight size={16} /></Link></Reveal></section></section> }
function ToolLogo({ kind, label }) { const sources = { photoshop: '/images/photoshop.webp', canva: '/images/canva.webp', csp: '/images/csp.webp' }; return <img className={`tool-logo tool-logo-${kind}`} src={sources[kind]} alt={`${label} logo`} loading="lazy" decoding="async" /> }
function ToolkitSection() { return <section className="about-toolkit-section section-shell"><div className="about-toolkit-heading"><h2>Creative <em>Toolkit.</em></h2></div><div className="about-toolkit-grid"><article className="reveal"><ToolLogo kind="photoshop" label="Adobe Photoshop" /><h3>Adobe Photoshop</h3></article><article className="reveal"><ToolLogo kind="canva" label="Canva" /><h3>Canva</h3></article><article className="reveal"><ToolLogo kind="csp" label="Clip Studio Paint" /><h3>Clip Studio Paint <span>(CSP)</span></h3></article></div></section> }
function PageIntro({ title, copy, className = '' }) { return <section className={`page-intro section-shell ${className}`}><Reveal><h1>{title}</h1>{copy && <p>{copy}</p>}</Reveal></section> }

function ProjectCarousel({ items, onProjectOpen, isProjectOpen, ariaLabel = 'Portfolio projects', className = '' }) {
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const pointerRef = useRef({ id: null, startX: 0, startY: 0, axis: null, startPosition: 0 })
  const suppressClickRef = useRef(false)
  const hoverPauseRef = useRef(false)
  const interactionTimerRef = useRef(null)
  const [desiredVisible, setDesiredVisible] = useState(() => window.innerWidth >= 1024 ? 5 : window.innerWidth >= 768 ? 3 : 2)
  const [position, setPosition] = useState(0)
  const [step, setStep] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [userPaused, setUserPaused] = useState(false)
  const [interactionPaused, setInteractionPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const effectiveVisible = desiredVisible
  const visualItems = useMemo(() => {
    const visualCopies = items.length > 1 ? Math.max(2, Math.ceil((effectiveVisible + items.length) / items.length)) : 1
    return Array.from({ length: visualCopies }, () => items).flat()
  }, [effectiveVisible, items])
  const handleCardOpen = useCallback((selected) => onProjectOpen(selected, projectsForCategory(selected)), [onProjectOpen])
  const cycleLength = items.length * step
  const normalizePosition = useCallback((value) => cycleLength ? ((value % cycleLength) + cycleLength) % cycleLength : 0, [cycleLength])
  const pauseAfterInteraction = useCallback(() => {
    setInteractionPaused(true)
    window.clearTimeout(interactionTimerRef.current)
    interactionTimerRef.current = window.setTimeout(() => setInteractionPaused(false), 1800)
  }, [])
  const move = useCallback((direction, userInitiated = true) => {
    if (!items.length) return
    if (userInitiated) pauseAfterInteraction()
    setPosition((current) => normalizePosition(current + direction * step))
  }, [items.length, normalizePosition, pauseAfterInteraction, step])
  useEffect(() => {
    const updateVisible = () => setDesiredVisible(window.innerWidth >= 1024 ? 5 : window.innerWidth >= 768 ? 3 : 2)
    window.addEventListener('resize', updateVisible, { passive: true })
    return () => window.removeEventListener('resize', updateVisible)
  }, [])
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReducedMotion(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateMotion)
    return () => mediaQuery.removeEventListener('change', updateMotion)
  }, [])
  useEffect(() => () => window.clearTimeout(interactionTimerRef.current), [])
  useEffect(() => {
    const observer = typeof IntersectionObserver !== 'undefined' && viewportRef.current ? new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: .1 }) : null
    observer?.observe(viewportRef.current)
    return () => observer?.disconnect()
  }, [])
  useEffect(() => {
    const measure = () => {
      const card = trackRef.current?.firstElementChild
      if (!card) return
      const gap = Number.parseFloat(window.getComputedStyle(trackRef.current).gap) || 0
      setStep(card.getBoundingClientRect().width + gap)
    }
    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer && viewportRef.current) observer.observe(viewportRef.current)
    window.addEventListener('resize', measure, { passive: true })
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure) }
  }, [effectiveVisible, items.length])
  useEffect(() => {
    if (reducedMotion || userPaused || isHovering || isFocused || isDragging || interactionPaused || isProjectOpen || !isVisible || items.length <= 1 || !step) return undefined
    let frame = 0
    let previous = performance.now()
    const flow = (now) => {
      if (hoverPauseRef.current || viewportRef.current?.contains(document.activeElement)) {
        previous = now
        frame = window.requestAnimationFrame(flow)
        return
      }
      const elapsed = Math.min(48, now - previous)
      previous = now
      setPosition((current) => normalizePosition(current + elapsed * .06))
      frame = window.requestAnimationFrame(flow)
    }
    frame = window.requestAnimationFrame(flow)
    return () => window.cancelAnimationFrame(frame)
  }, [effectiveVisible, isDragging, isFocused, isHovering, isProjectOpen, interactionPaused, isVisible, items.length, normalizePosition, reducedMotion, step, userPaused])
  const endDrag = useCallback((event) => {
    if (pointerRef.current.id !== event.pointerId) return
    const { startX, axis, startPosition } = pointerRef.current
    const distance = event.clientX - startX
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    pointerRef.current = { id: null, startX: 0, startY: 0, axis: null, startPosition: 0 }
    setIsDragging(false)
    setDragOffset(0)
    const wasSwipe = axis === 'x' && Math.abs(distance) > 40
    suppressClickRef.current = wasSwipe
    setPosition(normalizePosition(startPosition - distance))
    pauseAfterInteraction()
  }, [normalizePosition, pauseAfterInteraction])
  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointerRef.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, axis: null, startPosition: position }
    suppressClickRef.current = false
    setIsDragging(true)
    pauseAfterInteraction()
  }
  const handlePointerMove = (event) => {
    if (pointerRef.current.id !== event.pointerId) return
    const deltaX = event.clientX - pointerRef.current.startX
    const deltaY = event.clientY - pointerRef.current.startY
    if (!pointerRef.current.axis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 12) pointerRef.current.axis = Math.abs(deltaX) >= Math.abs(deltaY) ? 'x' : 'y'
    if (pointerRef.current.axis !== 'x') return
    setDragOffset(deltaX)
  }
  const handleClickCapture = (event) => {
    if (!suppressClickRef.current) return
    event.preventDefault()
    event.stopPropagation()
    suppressClickRef.current = false
  }
  const handlePointerEnter = (event) => {
    if (event.pointerType !== 'mouse') return
    hoverPauseRef.current = true
    setIsHovering(true)
  }
  const handlePointerLeave = (event) => {
    if (event.pointerType !== 'mouse') return
    hoverPauseRef.current = false
    setIsHovering(false)
  }
  const isAutoFlowing = !reducedMotion && !userPaused && !isHovering && !isFocused && !isDragging && !interactionPaused && !isProjectOpen && isVisible && items.length > 1 && Boolean(step)
  const currentIndex = step && items.length ? Math.floor(position / step) % items.length : 0
  const transform = `translate3d(${-position + dragOffset}px, 0, 0)`
  return <div className={`portfolio-carousel ${isAutoFlowing ? 'is-auto-flowing' : ''} ${className}`.trim()} role="region" aria-roledescription="carousel" aria-label={ariaLabel}>
    <div className="portfolio-carousel-toolbar">
      <p className="portfolio-carousel-status" aria-live="polite">{items.length ? `${currentIndex + 1} of ${items.length}` : 'No projects in this category'}</p>
      <div className="portfolio-carousel-controls">
        <button className="portfolio-carousel-control" type="button" onClick={() => move(-1)} disabled={items.length <= 1} aria-label="Previous projects"><ArrowLeft size={17} /></button>
        <button className="portfolio-carousel-control" type="button" onClick={() => move(1)} disabled={items.length <= 1} aria-label="Next projects"><ArrowRight size={17} /></button>
        <button className="portfolio-carousel-control portfolio-carousel-play" type="button" onClick={() => setUserPaused((current) => !current)} aria-label={userPaused ? 'Play automatic project slider' : 'Pause automatic project slider'} aria-pressed={userPaused}>{userPaused ? <Play size={16} /> : <Pause size={16} />}</button>
      </div>
    </div>
    <div ref={viewportRef} className={`portfolio-carousel-viewport${isDragging ? ' is-dragging' : ''}`} style={{ '--carousel-visible': effectiveVisible }} onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave} onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onClickCapture={handleClickCapture} onKeyDown={(event) => { if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) } if (event.key === 'ArrowRight') { event.preventDefault(); move(1) } if (event.key === 'Home') { event.preventDefault(); setPosition(0) } if (event.key === 'End') { event.preventDefault(); setPosition(normalizePosition(Math.max(0, cycleLength - step))) } }} tabIndex="0" aria-label="Use arrow keys to browse projects">
      <div ref={trackRef} className="portfolio-carousel-track" style={{ transform }}>
        {visualItems.map((project, projectIndex) => <ProjectCard key={`${project.image}-${projectIndex}`} project={project} eager={projectIndex < effectiveVisible} className="portfolio-carousel-card" ariaHidden={projectIndex >= items.length} onProjectOpen={onProjectOpen ? handleCardOpen : undefined} />)}
      </div>
    </div>
    <p className="portfolio-carousel-hint">Drag or swipe to explore projects</p>
  </div>
}

function PortfolioPage({ onProjectOpen, isProjectOpen }) { const [filter, setFilter] = useState(() => { const value = new URLSearchParams(window.location.search).get('category'); return PORTFOLIO_FILTERS.some(({ key }) => key === value) ? value : 'illustrations' }); const filtered = useMemo(() => allProjects.filter((project) => categoryFor(project) === filter), [filter]); const selectFilter = (key) => { setFilter(key); const url = `/portfolio?category=${encodeURIComponent(key)}`; window.history.replaceState({ ...window.history.state, route: url, portfolioFilter: key }, '', url) }; return <><PageIntro className="portfolio-page-intro" title={<>A Collection of <em>Creative Expressions.</em></>} copy="A curated collection of illustrations, characters and visual designs, exploring imagination, artistic expression and meaningful storytelling." /><section className="portfolio-page-section section-shell"><div className="portfolio-page-filter" role="tablist" aria-label="Portfolio categories">{PORTFOLIO_FILTERS.map(({ key, label }) => <button key={key} type="button" role="tab" aria-selected={filter === key} className={filter === key ? 'active' : ''} onClick={() => selectFilter(key)}>{label}</button>)}</div><ProjectCarousel key={filter} items={filtered} onProjectOpen={onProjectOpen} isProjectOpen={isProjectOpen} /></section></> }

function ServicesPage() { return <><PageIntro className="services-page-intro" title={<>Art with <em>Intention.</em></>} copy="Imagination, expression and thoughtful visual design." /><section className="services-page-section section-shell"><div className="services-menu" aria-label="Creative services">{serviceItems.map((service) => { const Icon = service.icon; return <Link className="services-menu-row" key={service.slug} to={`/services/${service.slug}`} aria-label={`Explore ${service.label}`}><span className="services-menu-icon"><Icon size={20} strokeWidth={1.5} /></span><span className="services-menu-copy"><strong>{service.label}</strong><small>{service.slug === 'illustrations' ? 'Artistic visual storytelling.' : service.slug === 'character-illustrations' ? 'Distinctive personalities brought to life.' : service.slug === 'childrens-book-illustrations' ? 'Imaginative visuals for young minds.' : service.slug === 'poster-designs' ? 'Bold concepts and visual communication.' : 'Purposeful visuals for digital platforms.'}</small></span><ArrowUpRight className="services-menu-arrow" size={20} strokeWidth={1.5} /></Link>})}</div></section></> }

function ServiceDetailPage({ slug, onProjectOpen, isProjectOpen }) { const service = serviceBySlug(slug); if (!service) return <NotFound />; const Icon = service.icon; const selectedProjects = allProjects.filter((project) => serviceCategoryMatches(project, service.category)); return <section className="service-detail-page section-shell"><BackLink className="service-detail-back" fallback="/services" /><div className="service-detail-intro"><span className="services-menu-icon"><Icon size={21} strokeWidth={1.5} /></span><div><p className="eyebrow">Creative service</p><h1>{service.label}</h1><p>{service.description}</p></div></div>{selectedProjects.length > 0 ? <section className="service-related-projects" aria-labelledby="related-projects-title"><SectionHeading title={<>Related <em>Projects.</em></>} copy="Explore selected creative work related to this service." /><ProjectCarousel items={selectedProjects} onProjectOpen={onProjectOpen} isProjectOpen={isProjectOpen} ariaLabel={`Related ${service.label} projects`} /></section> : <div className="service-detail-empty"><Share2 size={22} /><p>{service.description}</p></div>}<Link className="button button-primary service-detail-contact" to="/contact">Discuss this service <ArrowUpRight size={16} /></Link></section> }

function WhatsAppMark({ size = 18 }) { return <svg className="whatsapp-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.7 11.7 0 0 0 12.1 0C5.6 0 .4 5.2.4 11.7c0 2.1.6 4.1 1.6 5.9L.3 24l6.6-1.7a11.7 11.7 0 0 0 5.2 1.2h.1c6.4 0 11.7-5.2 11.7-11.7 0-3.1-1.2-6.1-3.4-8.3Zm-8.3 18c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.9 1 1-3.8-.3-.4a9.7 9.7 0 1 1 8.6 4.8Zm5.3-7.3c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-1.7-.9-2.8-1.6-3.9-3.6-.3-.5.3-.5.8-1.7.1-.3 0-.5-.1-.7-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1-1.1 2.4s1.1 2.8 1.3 3c.2.2 2.1 3.2 5.1 4.5.7.3 1.7-.7 1.9-1.3.2-.6.2-1.2.1-1.4-.1-.1-.4-.2-.7-.4Z" /></svg> }
function ContactPage() { const [form, setForm] = useState({ name: '', email: '', phone: '', services: [], details: '' }); const [formError, setFormError] = useState(''); const options = [...serviceItems.map(({ label, icon }) => [label, icon]), ['Other', Ellipsis]]; const update = (event) => { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })); setFormError('') }; const toggle = (service) => { setForm((current) => ({ ...current, services: current.services.includes(service) ? current.services.filter((item) => item !== service) : [...current.services, service] })); setFormError('') }; const submit = (event) => { event.preventDefault(); const name = form.name.trim(); const email = form.email.trim(); const phone = form.phone.trim(); const details = form.details.trim(); if (!name || !phone || !form.services.length || !details) { setFormError('Please complete your name, phone number, select at least one service and add your project details.'); return }; if (email && !/^\S+@\S+\.\S+$/.test(email)) { setFormError('Please enter a valid email address or leave it blank.'); return }; const message = `Hi Amalki!\n\nI'd like to discuss a creative project with you.\n\nName: ${name}\nPhone: ${phone}${email ? `\nEmail: ${email}` : ''}\n\nInterested Services:\n${form.services.map((service) => `• ${service}`).join('\n')}\n\nProject Details:\n${details}`; window.open(`https://wa.me/94761195709?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer') }; return <><PageIntro className="contact-hero-intro" title={<>Let's Create <em>Something Extraordinary.</em></>} copy="Have an idea in mind? I'd love to hear about it." /><section className="contact-page-section section-shell"><div className="contact-page-layout"><Reveal className="contact-page-intro"><p>Let's turn your vision into something meaningful and memorable.</p><div className="contact-page-actions"><a className="contact-action-card" href="mailto:nayanatharaamalki99@gmail.com"><span className="contact-action-icon"><Mail size={19} /></span><span><strong>Email</strong><small>Send an email</small></span><ArrowUpRight size={18} /></a><a className="contact-action-card" href="https://wa.me/94761195709" target="_blank" rel="noreferrer"><span className="contact-action-icon"><WhatsAppMark size={18} /></span><span><strong>WhatsApp</strong><small>Start a conversation</small></span><ArrowUpRight size={18} /></a><a className="contact-action-card" href="tel:+94761195709"><span className="contact-action-icon"><Phone size={19} /></span><span><strong>Call</strong><small>Let's talk about your project</small></span><ArrowUpRight size={18} /></a></div><p className="contact-location"><MapPin size={17} /> Based in Sri Lanka</p></Reveal><form className="contact-enquiry-form reveal" onSubmit={submit} noValidate><div className="contact-form-heading"><h2>Tell me about your project.</h2><p>Share your ideas and let's bring your vision to life.</p></div><div className="contact-form-fields"><label><span className="contact-field-label"><UserRound size={15} /> Full Name</span><input name="name" type="text" value={form.name} onChange={update} placeholder="Your name" required autoComplete="name" /></label><label><span className="contact-field-label"><Mail size={15} /> Email Address <small>(optional)</small></span><input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" /></label><label><span className="contact-field-label"><Phone size={15} /> Phone Number</span><input name="phone" type="tel" value={form.phone} onChange={update} placeholder="Your phone number" required autoComplete="tel" /></label><fieldset className="contact-service-field"><legend><span className="contact-field-label"><Layers size={15} /> What can I help you with?</span></legend><p className="contact-service-hint">Select one or more creative services.</p><div className="contact-service-options">{options.map(([service, Icon]) => <label className={`contact-service-card ${form.services.includes(service) ? 'is-selected' : ''}`} key={service}><input type="checkbox" checked={form.services.includes(service)} onChange={() => toggle(service)} /><span className="contact-service-checkbox"><Check size={14} /></span><Icon className="contact-service-card-icon" size={20} /><span className="contact-service-card-name">{service}</span></label>)}</div></fieldset><label><span className="contact-field-label"><PenLine size={15} /> Project Details</span><textarea name="details" value={form.details} onChange={update} placeholder="Your ideas, inspiration and creative requirements..." rows="6" required /></label></div>{formError && <p className="contact-form-error" role="alert">{formError}</p>}<button className="contact-submit button button-primary" type="submit"><WhatsAppMark size={18} /> <span>Continue to WhatsApp</span> <ArrowUpRight size={17} /></button><p className="contact-form-note"><LockKeyhole size={14} /> Review and send your enquiry directly through WhatsApp.</p></form></div></section></> }

function ProjectPage({ slug, onProjectOpen }) { const project = projectBySlug(slug); if (!project) return <NotFound />; const categoryProjects = projectsForCategory(project); const index = categoryProjects.findIndex((item) => item.image === project.image); const related = categoryProjects.filter((item) => item.image !== project.image); const isElle = project.title === 'ELLE Fashion Editorial'; const priority = isElle ? ['Beauty Lives in the Details', 'Form in Motion', 'Flower Season', 'Bloom Quietly', 'REFLECT'] : []; const prioritySet = new Set(priority); const relatedByTitle = new Map(related.map((item) => [item.title, item])); const sandakada = isElle ? relatedByTitle.get('Sandakada Pahana') : undefined; const hibiscus = isElle ? relatedByTitle.get('Hibiscus') : undefined; const orderedRelated = [...priority.map((title) => relatedByTitle.get(title)).filter(Boolean), ...related.filter((item) => !prioritySet.has(item.title) && (!isElle || !['Sandakada Pahana', 'Hibiscus'].includes(item.title))), ...(sandakada ? [sandakada] : []), ...(hibiscus ? [hibiscus] : [])]; const previous = categoryProjects[(index - 1 + categoryProjects.length) % categoryProjects.length]; const next = categoryProjects[(index + 1) % categoryProjects.length]; const openSelectedProject = (event) => { event.preventDefault(); onProjectOpen(project) }; return <section className="project-page section-shell"><div className="project-page-back"><BackLink fallback="/portfolio" /></div><div className="project-page-layout"><a className="project-page-art" href={projectPath(project)} onClick={openSelectedProject} onMouseDown={(event) => { if (event.button === 0) event.preventDefault() }} aria-label={`Preview ${project.title}`}><img src={project.image} alt={project.alt || `${project.title} — ${portfolioCategoryFor(project)}`} decoding="async" /></a><div className="project-page-info"><p className="eyebrow">{portfolioCategoryFor(project)}</p><h1>{project.title}</h1><p className="project-page-description">{projectDescription(project)}</p><p className="project-detail-line"><strong>Artist</strong> Amalki Nayanathara</p><p className="project-detail-line"><strong>Project type</strong> {portfolioCategoryFor(project)}</p><div className="project-page-navigation"><Link to={projectPath(previous)}><ArrowLeft /> Previous</Link><Link to={projectPath(next)}>Next <ArrowRight /></Link></div></div></div>{orderedRelated.length > 0 && <section className="related-projects" aria-labelledby="project-category-gallery-title"><SectionHeading title={<>More in <em>{portfolioCategoryFor(project)}</em></>} copy="Explore every other project in this category." /><ProjectGrid items={orderedRelated} className="related-project-grid" /></section>}</section> }
function NotFound() { return <section className="not-found-page section-shell"><h1>This page took a <em>different route.</em></h1><p>Let's get you back to the work.</p><Link className="button button-primary" to="/"><ArrowLeft size={16} /> Back home</Link></section> }

function SplashScreen({ onComplete, duration = 2000 }) {
  const [isExiting, setIsExiting] = useState(false)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) { onComplete(); return undefined }
    const exitTimer = window.setTimeout(() => setIsExiting(true), Math.max(0, duration - 550))
    const completeTimer = window.setTimeout(onComplete, duration)
    return () => { window.clearTimeout(exitTimer); window.clearTimeout(completeTimer) }
  }, [duration, onComplete])
  return <div className={`splash-screen${isExiting ? ' is-exiting' : ''}`} role="status" aria-label="AMALKI loading"><div className="splash-screen-glow" /><img src="/images/logo.png" alt="AMALKI" decoding="async" /></div>
}

function App() { const { route, navigate } = useRouter(); const [lightboxState, setLightboxState] = useState(null); const [splashState, setSplashState] = useState({ visible: true, key: 0, duration: 2000 }); const openProject = useCallback((project, collection) => { window.dispatchEvent(new CustomEvent('amalki:route-transition', { detail: { to: projectPath(project), navigation: 'project-detail' } })); setLightboxState({ project, collection: collection?.length ? collection : projectsForCategory(project) }) }, []); const closeProject = useCallback(() => setLightboxState(null), []); const changeProject = useCallback((project) => setLightboxState((current) => current ? { ...current, project } : current), []); const dismissSplash = useCallback(() => setSplashState((current) => ({ ...current, visible: false })), []); useEffect(() => { const showSplash = (event) => { const { navigation, to } = event.detail || {}; if (navigation === 'project-detail' || to?.startsWith('/portfolio/')) return; setSplashState((current) => ({ visible: true, key: current.key + 1, duration: 1000 })) }; window.addEventListener('amalki:route-transition', showSplash); return () => window.removeEventListener('amalki:route-transition', showSplash) }, []); usePageMeta(route); usePageAnimations(route); const page = route.name === 'project' ? <ProjectPage slug={route.slug} onProjectOpen={openProject} /> : route.name === 'service' ? <ServiceDetailPage slug={route.slug} onProjectOpen={openProject} isProjectOpen={Boolean(lightboxState)} /> : route.name === 'home' ? <HomePage onProjectOpen={openProject} /> : route.name === 'about' ? <AboutPage /> : route.name === 'portfolio' ? <PortfolioPage onProjectOpen={openProject} isProjectOpen={Boolean(lightboxState)} /> : route.name === 'services' ? <ServicesPage /> : route.name === 'contact' ? <ContactPage /> : <NotFound />; return <div className="app-shell"><RouterBridge navigate={navigate} /><Background /><Header routeName={route.name} /><main className="page-transition" key={`${route.name}-${route.slug || ''}`}>{page}</main><Footer /><ArtworkLightbox project={lightboxState?.project} collection={lightboxState?.collection} onClose={closeProject} onChange={changeProject} />{splashState.visible && <SplashScreen key={splashState.key} duration={splashState.duration} onComplete={dismissSplash} />}</div> }

export default App
