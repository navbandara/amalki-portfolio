import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, BriefcaseBusiness, Check, Eye, GraduationCap, LayoutTemplate as Layers, LockKeyhole, Mail, MapPin, Menu, Palette, PenLine, PenTool, Phone, Share2, UserRound, X } from 'lucide-react'
import projects from './data/projects.json'
import './App.css'

gsap.registerPlugin(ScrollTrigger)

const navItems = [['Home', 'home'], ['About', 'about'], ['Work', 'work'], ['Services', 'services'], ['Toolkit', 'toolkit'], ['Contact', 'contact']]
const serviceItems = [['Digital Illustrations', 'Transforming imagination into expressive and captivating visual experiences through artistic detail, colour and creative composition.', Palette, []], ['Character Illustrations', 'Creating distinctive characters filled with personality, emotion, depth and visual storytelling.', PenTool, ['/images/projects/warrior-queen.webp', '/images/projects/red-haired-girl.webp', '/images/projects/naga-queen.webp', '/images/projects/moon-goddess.webp']], ["Children's Book Illustrations", 'Bringing magical stories to life through imaginative characters and enchanting illustrations for young readers.', BookOpen, ['/images/projects/the-secret-library.webp', '/images/projects/little-girl.webp']], ['Poster Designs', 'Creating eye-catching posters through bold typography, thoughtful composition and impactful visual communication.', Layers, ['/images/projects/beauty-lives-in-the-details.webp', '/images/projects/sandakada-pahana.webp']], ['Social Media Post Design', 'Creative and visually engaging social media designs tailored to your brand, helping you communicate effectively and stand out across digital platforms.', Share2, []]]
const posterServicePreviews = projects.filter((project) => project.category === 'Poster Design').map(({ title, image }) => ({ title, image }))
const servicePreviewMap = {
  'Digital Illustrations': [{ title: 'Serenity Beneath', image: '/images/projects/serenity-beneath.webp' }, { title: 'Streets of Ceylon', image: '/images/projects/streets-of-ceylon.webp' }],
  'Character Illustrations': [{ title: 'Silver-Haired Elf', image: '/images/projects/silver-haired-elf.webp' }, { title: 'Gara Yakinni', image: '/images/projects/naga-queen.webp' }, { title: 'Moon Goddess', image: '/images/projects/moon-goddess.webp' }, { title: 'Mermaid Queen', image: '/images/projects/mermaid-queen.webp' }, { title: 'Warrior Queen', image: '/images/projects/warrior-queen.webp' }, { title: 'Red-Haired Girl', image: '/images/projects/red-haired-girl.webp' }, { title: 'Golden Empress', image: '/images/projects/golden-empress.webp' }, { title: 'Winter Blossom', image: '/images/projects/winter-blossom.webp' }, { title: 'Peacock Enchantress', image: '/images/projects/peacock-enchantress.webp' }, { title: 'Lavender Dreams', image: '/images/projects/lavender-dreams.webp' }],
  "Children's Book Illustrations": [{ title: 'The Secret Library', image: '/images/projects/the-secret-library.webp' }, { title: 'Little Girl', image: '/images/projects/little-girl.webp' }],
  'Poster Designs': [...posterServicePreviews, { title: 'A New Perspective', image: '/images/projects/a-new-perspective.webp' }],
  'Social Media Post Design': []
}
const categories = ['All Works', 'Graphic Design', 'Editorial Design', 'Digital Illustration', 'Character Design', 'Cultural Art', 'Storybook Illustration']
const categoryFor = (project) => { if (['Gara Yakinni', 'Moon Goddess'].includes(project.title)) return 'Character Design'; if (project.title === 'Sandakada Pahana' || project.title.includes('Lotus Tower')) return 'Editorial Design'; if (['Gara Yaka', 'Hibiscus'].includes(project.title)) return 'Cultural Art'; if (project.title === 'The Secret Library' || project.title === 'Little Girl') return 'Storybook Illustration'; if (project.category === 'Poster Design' || project.category === 'Photo Manipulation') return 'Graphic Design'; return project.category }
const projectDescription = (project) => project.description || `Original ${categoryFor(project).toLowerCase()} artwork from AMALKI's portfolio collection.`

function Background() {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    let idleHandle
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let availableTravel = 0
    let frame = 0
    let visible = true
    let hidden = document.hidden
    const updateTravel = () => {
      const ratio = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 9 / 16
      const renderedWidth = Math.max(window.innerWidth, window.innerHeight * ratio)
      const renderedHeight = renderedWidth / ratio
      availableTravel = Math.max(0, renderedHeight - window.innerHeight)
      updatePosition()
    }
    const updatePosition = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const progress = Math.min(1, Math.max(0, window.scrollY / scrollRange))
        gsap.set(video, { y: -availableTravel * progress, force3D: true })
      })
    }
    const syncPlayback = () => {
      const shouldPause = hidden || !visible || reducedMotion.matches
      if (shouldPause) video.pause()
      else video.play().catch(() => {})
    }
    const startVideo = () => {
      if (!video.src) {
        video.src = video.dataset.src
        video.load()
      }
      syncPlayback()
    }
    const handleVisibility = () => { hidden = document.hidden; syncPlayback() }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncPlayback() }, { threshold: 0 })
    const handleMotionPreference = () => { syncPlayback(); updatePosition() }
    video.addEventListener('loadedmetadata', updateTravel)
    window.addEventListener('resize', updateTravel, { passive: true })
    window.addEventListener('scroll', updatePosition, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    reducedMotion.addEventListener('change', handleMotionPreference)
    observer.observe(video)
    updateTravel()
    const runWhenIdle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 0))
    idleHandle = runWhenIdle(startVideo, { timeout: 1200 })
    return () => {
      if (window.cancelIdleCallback && idleHandle) window.cancelIdleCallback(idleHandle)
      else if (idleHandle) window.clearTimeout(idleHandle)
      if (frame) window.cancelAnimationFrame(frame)
      video.removeEventListener('loadedmetadata', updateTravel)
      window.removeEventListener('resize', updateTravel)
      window.removeEventListener('scroll', updatePosition)
      document.removeEventListener('visibilitychange', handleVisibility)
      reducedMotion.removeEventListener('change', handleMotionPreference)
      observer.disconnect()
    }
  }, [])

  return <><div className="background-video-layer" aria-hidden="true"><video ref={videoRef} className="background-video" src="/videos/portfolio-background.mp4" poster="/images/portfolio-poster.jpg" autoPlay loop muted playsInline preload="auto" /><div className="background-video-overlay" /></div><div className="ambient" aria-hidden="true"><div className="ambient-orb ambient-orb-one" /><div className="ambient-orb ambient-orb-two" /><div className="ambient-grid" /></div></>
}
function Navbar({ active }) { const [open, setOpen] = useState(false); return <header className={`site-nav ${open ? 'is-open' : ''}`}><a className="brand-lockup" href="#home" aria-label="AMALKI home"><img src="/images/logo.png" alt="AMALKI" decoding="async" /></a><nav className="desktop-nav" aria-label="Primary navigation">{navItems.map(([label, id]) => <a key={id} className={active === id ? 'active' : ''} href={`#${id}`}>{label}</a>)}</nav><a className="nav-cta" href="#contact">Let's connect <ArrowUpRight size={15} /></a><button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>{open && <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={15} /></a>)}</nav>}</header> }
function SectionHeading({ eyebrow, title, copy }) { return <div className="section-heading reveal"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{copy && <p className="section-copy">{copy}</p>}</div> }
function PortfolioCoverHero({ onOpen }) {
  const coverRef = useRef(null)
  const animationRef = useRef(null)
  const hoverRef = useRef(false)
  const syncRef = useRef(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mediaQuery.matches) return undefined
    let inView = true
    let tabHidden = false
    let observer
    let handleVisibility
    const context = gsap.context(() => {
      const panels = gsap.utils.toArray('.portfolio-cover-panel')
      const images = gsap.utils.toArray('.portfolio-cover-panel img')
      gsap.set(images, { transformOrigin: 'center' })
      const imageWrappers = gsap.utils.toArray('.portfolio-cover-panel-image')
      const letters = gsap.utils.toArray('.portfolio-cover-title-letter')
      const year = '.portfolio-cover-year'
      const byline = '.portfolio-cover-byline'
      const supporting = ['.portfolio-cover-roles', '.portfolio-cover-tagline']
      const contacts = '.portfolio-cover-contact-links a'
      const timeline = gsap.timeline({ repeat: -1, repeatDelay: 0, defaults: { ease: 'sine.inOut' } })
      const pauseState = () => { timeline.paused(hoverRef.current || tabHidden || !inView) }
      syncRef.current = pauseState

      panels.forEach((panel, index) => {
        const start = index * .18
        timeline.to(panel, { y: -5, duration: .72 }, start).to(panel, { y: 0, duration: .72 }, start + 1.5)
      })
      imageWrappers.forEach((wrapper, index) => {
        const start = index * .18
        timeline.to(wrapper, { scale: 1.018, duration: .72 }, start).to(wrapper, { scale: 1, duration: .72 }, start + 1.5)
      })
      letters.forEach((letter, index) => {
        const start = .25 + index * .04
        timeline.to(letter, { y: -2, opacity: .9, duration: .36 }, start).to(letter, { y: 0, opacity: 1, duration: .36 }, start + 1.5)
      })
      timeline.to(year, { y: -3, filter: 'brightness(1.08)', duration: .45 }, .65).to(year, { y: 0, filter: 'brightness(1)', duration: .45 }, 2.15)
        .to(byline, { y: -2, opacity: .9, duration: .4 }, .85).to(byline, { y: 0, opacity: 1, duration: .4 }, 2.15)
        .to(supporting, { y: -2, opacity: .92, duration: .4, stagger: .08 }, 1.05).to(supporting, { y: 0, opacity: 1, duration: .4, stagger: .08 }, 2.2)
        .to(contacts, { y: -2, opacity: .94, duration: .4, stagger: .07 }, 1.2).to(contacts, { y: 0, opacity: 1, duration: .4, stagger: .07 }, 2.25)
      animationRef.current = timeline
      pauseState()
      observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; pauseState() }, { threshold: .1 })
      if (coverRef.current) observer.observe(coverRef.current)
      handleVisibility = () => { tabHidden = document.hidden; pauseState() }
      document.addEventListener('visibilitychange', handleVisibility)
    }, coverRef)
    return () => {
      observer?.disconnect()
      if (handleVisibility) document.removeEventListener('visibilitychange', handleVisibility)
      animationRef.current = null
      syncRef.current = null
      context.revert()
    }
  }, [])

  const handleArtworkHover = (isHovering) => { hoverRef.current = isHovering; syncRef.current?.() }
  const coverProjects = ['Gara Yakinni', 'Warrior Queen', 'Mermaid Queen', 'Moon Goddess'].map((title) => projects.find((project) => project.title === title))

  return <section id="home" ref={coverRef} className="portfolio-cover section-shell"><div className="portfolio-cover-layout"><div className="portfolio-cover-panels" aria-label="Featured AMALKI artworks">{coverProjects.map((project, index) => <button className="portfolio-cover-panel" key={project.title} type="button" onMouseEnter={() => handleArtworkHover(true)} onMouseLeave={() => handleArtworkHover(false)} onFocus={() => handleArtworkHover(true)} onBlur={() => handleArtworkHover(false)} onClick={() => onOpen(project)} aria-label={`View ${project.title}`}><span className="portfolio-cover-panel-image"><img src={project.image} alt={project.title} width="1024" height="1280" fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" /></span><span className="portfolio-cover-panel-info"><small>{categoryFor(project)}</small><strong>{project.title}</strong><span>View Project <ArrowUpRight size={14} /></span></span></button>)}</div><div className="portfolio-cover-copy"><p className="portfolio-cover-kicker">Design portfolio</p><h1 aria-label="PORTFOLIO 2026"><span className="portfolio-cover-title-word" aria-hidden="true">{'PORTFOLIO'.split('').map((letter, index) => <span className="portfolio-cover-title-letter" key={`${letter}-${index}`}>{letter}</span>)}</span> <em className="portfolio-cover-year">2026</em></h1><p className="portfolio-cover-byline">BY <strong>AMALKI NAYANATHARA</strong></p><div className="portfolio-cover-rule" /><p className="portfolio-cover-roles"><span>Graphic Designer</span><span>Digital Illustrator</span></p><p className="portfolio-cover-tagline">Design Beyond the Ordinary.</p><div className="portfolio-cover-contact-links"><a className="portfolio-cover-contact-email" href="mailto:nayanatharaamalki99@gmail.com" aria-label="Email Amalki"><Mail size={17} aria-hidden="true" /><span>Email</span></a><a href="https://wa.me/94781978553" target="_blank" rel="noreferrer" aria-label="Message Amalki on WhatsApp"><svg className="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.7 11.7 0 0 0 12.1 0C5.6 0 .4 5.2.4 11.7c0 2.1.6 4.1 1.6 5.9L.3 24l6.6-1.7a11.7 11.7 0 0 0 5.2 1.2h.1c6.4 0 11.7-5.2 11.7-11.7c0-3.1-1.2-6.1-3.4-8.3Zm-8.3 18c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.9 1 1-3.8-.3-.4a9.7 9.7 0 1 1 8.6 4.8Zm5.3-7.3c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-1.7-.9-2.8-1.6-3.9-3.6-.3-.5.3-.5.8-1.7.1-.3 0-.5-.1-.7-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1-1.1 2.4s1.1 2.8 1.3 3c.2.2 2.1 3.2 5.1 4.5.7.3 1.2.5 1.6.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.1-1.4-.1-.1-.4-.2-.7-.4Z" /></svg><span>WhatsApp</span></a><a href="tel:+94781978553" aria-label="Call Amalki"><Phone size={17} aria-hidden="true" /><span>Call</span></a></div></div></div></section>
}
function ServiceList({ onOpen }) { const [selectedIndex, setSelectedIndex] = useState(0); const selected = serviceItems[selectedIndex]; const SelectedIcon = selected[2]; const selectedPreviews = servicePreviewMap[selected[0]] || []; const whatsappUrl = `https://wa.me/94781978553?text=${encodeURIComponent(`Hi Amalki! I'd like to discuss a project related to ${selected[0]}.`)}`; useEffect(() => { requestAnimationFrame(() => ScrollTrigger.refresh()); }, [selectedIndex]); return <div className="service-showcase"><div className="service-navigation" role="tablist" aria-label="Creative services">{serviceItems.map(([title, , Icon], index) => { const isSelected = selectedIndex === index; return <button className={`service-navigation-row ${isSelected ? 'is-selected' : ''}`} key={title} type="button" role="tab" aria-selected={isSelected} aria-controls="service-details-panel" onClick={() => setSelectedIndex(index)}><span className="service-navigation-number">0{index + 1}</span><span className="service-navigation-icon"><Icon size={21} strokeWidth={1.5} /></span><span className="service-navigation-title">{title}</span><ArrowRight className="service-navigation-arrow" size={17} aria-hidden="true" /></button>})}</div><div id="service-details-panel" key={selected[0]} className="service-details-panel service-details-panel-visible" role="tabpanel"><div className="service-details-header"><div className="service-details-title"><span className="service-details-icon"><SelectedIcon size={22} strokeWidth={1.5} /></span><div><p className="service-details-number">0{selectedIndex + 1} / CREATIVE SERVICE</p><h3>{selected[0]}</h3></div></div></div><p className="service-details-description">{selected[1]}</p><div className="service-details-previews">{selectedPreviews.map((preview) => { const project = projects.find((item) => item.title === preview.title); const card = <><div className="service-preview-image"><img src={preview.image} alt={preview.title} loading="lazy" decoding="async" />{project && <span className="service-preview-view">View Project <ArrowUpRight size={13} /></span>}</div><span className="service-preview-title">{preview.title}</span></>; return project ? <button className="service-preview-card" key={preview.title} type="button" onClick={() => onOpen(project)} aria-label={`View ${preview.title}`}>{card}</button> : <div className="service-preview-card" key={preview.title}>{card}</div> })}</div><a className="button button-primary service-discuss-button" href={whatsappUrl} target="_blank" rel="noreferrer">Discuss a Project <ArrowUpRight size={16} /></a></div></div> }

function ToolLogo({ kind, label }) { const sources = { photoshop: '/images/photoshop.webp', canva: '/images/canva.webp', csp: '/images/csp.webp' }; return <img className={`tool-logo tool-logo-${kind}`} src={sources[kind]} alt={`${label} logo`} loading="lazy" decoding="async" /> }

function WhatsAppMark({ size = 18 }) { return <svg className="whatsapp-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11.7 11.7 0 0 0 12.1 0C5.6 0 .4 5.2.4 11.7c0 2.1.6 4.1 1.6 5.9L.3 24l6.6-1.7a11.7 11.7 0 0 0 5.2 1.2h.1c6.4 0 11.7-5.2 11.7-11.7 0-3.1-1.2-6.1-3.4-8.3Zm-8.3 18c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.9 1 1-3.8-.3-.4a9.7 9.7 0 1 1 8.6 4.8Zm5.3-7.3c-.3-.2-1.7-.8-2-.9-.3-.1-.5-.2-.7.2-.2.3-.8.9-1 1.1-.2.2-.4.2-.7.1-1.7-.9-2.8-1.6-3.9-3.6-.3-.5.3-.5.8-1.7.1-.3 0-.5-.1-.7-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1-1.1 2.4s1.1 2.8 1.3 3c.2.2 2.1 3.2 5.1 4.5.7.3 1.2.5 1.6.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.1-1.4-.1-.1-.4-.2-.7-.4Z" /></svg> }

function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', services: [], details: '' })
  const [formError, setFormError] = useState('')
  const serviceOptions = [['Digital Illustrations', Palette], ['Character Illustrations', PenTool], ["Children's Book Illustrations", BookOpen], ['Poster Designs', Layers], ['Social Media Post Design', Share2], ['Other Creative Projects', Layers]]
  const updateField = (event) => { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })); if (formError) setFormError('') }
  const toggleService = (service) => { setForm((current) => ({ ...current, services: current.services.includes(service) ? current.services.filter((item) => item !== service) : [...current.services, service] })); if (formError) setFormError('') }
  const submitEnquiry = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim()
    const services = form.services
    const details = form.details.trim()
    if (!name || services.length === 0 || !details) { setFormError('Please complete your name, select at least one service and add your project details.'); return }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFormError('Please enter a valid email address or leave it blank.'); return }
    const emailLine = email ? `\nEmail: ${email}` : ''
    const message = `Hi Amalki!\n\nI'd like to discuss a creative project with you.\n\nName: ${name}${emailLine}\n\nInterested Services:\n${services.map((service) => `• ${service}`).join('\n')}\n\nProject Details:\n${details}\n\nLooking forward to hearing from you.`
    const destination = `https://wa.me/94781978553?text=${encodeURIComponent(message)}`
    window.open(destination, '_blank', 'noopener,noreferrer')
  }
  return <section id="contact" className="section-shell contact-section"><div className="contact-layout"><div className="contact-intro"><div className="contact-heading reveal"><p className="eyebrow">GET IN TOUCH</p><h2>Let's Create<br /><em>Something Extraordinary.</em></h2><p>Have an idea in mind? I'd love to hear about it. Together, let's turn your vision into something meaningful and memorable.</p></div><div className="contact-action-list"><a className="contact-action-card reveal" href="mailto:nayanatharaamalki99@gmail.com"><span className="contact-action-icon"><Mail size={19} aria-hidden="true" /></span><span><strong>Email Me</strong><small>Send an email</small></span><ArrowUpRight size={18} aria-hidden="true" /></a><a className="contact-action-card reveal" href="https://wa.me/94781978553" target="_blank" rel="noreferrer"><span className="contact-action-icon"><WhatsAppMark size={18} /></span><span><strong>WhatsApp</strong><small>Start a conversation</small></span><ArrowUpRight size={18} aria-hidden="true" /></a><a className="contact-action-card reveal" href="tel:+94781978553"><span className="contact-action-icon"><Phone size={19} aria-hidden="true" /></span><span><strong>Call Me</strong><small>Let's talk about your project</small></span><ArrowUpRight size={18} aria-hidden="true" /></a></div><p className="contact-location reveal"><MapPin size={17} aria-hidden="true" /> Based in Sri Lanka</p></div><form className="contact-enquiry-form reveal" onSubmit={submitEnquiry} noValidate><div className="contact-form-heading"><p className="eyebrow">PROJECT ENQUIRY <ArrowUpRight size={14} aria-hidden="true" /></p><h3>Tell Me About Your Project.</h3><p>Share your ideas and let's bring your vision to life.</p></div><div className="contact-form-fields"><label><span className="contact-field-label"><UserRound size={15} aria-hidden="true" /> Full Name</span><input name="name" type="text" value={form.name} onChange={updateField} placeholder="Your name" required autoComplete="name" /></label><label><span className="contact-field-label"><Mail size={15} aria-hidden="true" /> Email Address <small>(optional)</small></span><input name="email" type="email" value={form.email} onChange={updateField} placeholder="you@example.com" autoComplete="email" /></label><fieldset className="contact-service-field"><legend><span className="contact-field-label"><Layers size={15} aria-hidden="true" /> What can I help you with?</span></legend><p className="contact-service-hint">Select one or more creative services.</p><div className="contact-service-options">{serviceOptions.map(([service, Icon]) => <label className={`contact-service-card ${form.services.includes(service) ? 'is-selected' : ''}`} key={service}><input type="checkbox" name="services" value={service} checked={form.services.includes(service)} onChange={() => toggleService(service)} /><span className="contact-service-checkbox" aria-hidden="true"><Check size={14} /></span><Icon className="contact-service-card-icon" size={20} strokeWidth={1.6} aria-hidden="true" /><span className="contact-service-card-name">{service}</span></label>)}</div></fieldset><label><span className="contact-field-label"><PenLine size={15} aria-hidden="true" /> Project Details</span><textarea name="details" value={form.details} onChange={updateField} placeholder="Your ideas, inspiration and creative requirements..." rows="5" required /></label></div>{formError && <p className="contact-form-error" role="alert">{formError}</p>}<button className="contact-submit button button-primary" type="submit"><WhatsAppMark size={18} /> <span>Continue to WhatsApp</span> <ArrowUpRight size={17} /></button><p className="contact-form-note"><LockKeyhole size={14} aria-hidden="true" /> Review and send your enquiry directly through WhatsApp.</p></form></div></section>
}

function PortfolioSlider({ onOpen, viewerOpen }) {
  const [filter, setFilter] = useState('All Works')
  const [activeIndex, setActiveIndex] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isInView, setIsInView] = useState(true)
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const dragRef = useRef(null)
  const loopWidthRef = useRef(0)
  const xRef = useRef(0)
  const speedRef = useRef({ value: 1 })
  const flowRateRef = useRef(36)
  const interactionRef = useRef({ hover: false, focus: false, dragging: false, hidden: false })
  const draggedRef = useRef(false)
  const isAllWorks = filter === 'All Works'
  const filteredProjects = useMemo(() => {
    const matches = isAllWorks ? projects : projects.filter((project) => categoryFor(project) === filter)
    return [...new Map(matches.map((project) => [project.id ?? project.image ?? project.title, project])).values()]
  }, [filter, isAllWorks])
  const flowProjects = useMemo(() => [...filteredProjects, ...filteredProjects], [filteredProjects])
  const wrapX = useCallback((value) => { const width = loopWidthRef.current; if (!width) return value; let next = value % width; if (next > 0) next -= width; return next }, [])
  const syncMotion = useCallback(() => { const blocked = !isAllWorks || viewerOpen || reducedMotion || !isInView || Object.values(interactionRef.current).some(Boolean); gsap.to(speedRef.current, { value: blocked ? 0 : 1, duration: .45, ease: 'power2.out', overwrite: true }) }, [isAllWorks, viewerOpen, reducedMotion, isInView])
  const refreshLoop = useCallback(() => { const track = trackRef.current; if (!track || !isAllWorks) return; loopWidthRef.current = track.scrollWidth / 2; xRef.current = wrapX(xRef.current); gsap.set(track, { x: xRef.current, force3D: true }) }, [isAllWorks, wrapX])
  useEffect(() => { const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)'); const updateMotion = () => setReducedMotion(mediaQuery.matches); updateMotion(); mediaQuery.addEventListener('change', updateMotion); return () => mediaQuery.removeEventListener('change', updateMotion) }, [])
  useEffect(() => { syncMotion() }, [syncMotion])
  useEffect(() => { const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: .15 }); if (sectionRef.current) observer.observe(sectionRef.current); return () => observer.disconnect() }, [])
  useEffect(() => { const handleVisibility = () => { interactionRef.current.hidden = document.hidden; syncMotion() }; document.addEventListener('visibilitychange', handleVisibility); return () => document.removeEventListener('visibilitychange', handleVisibility) }, [syncMotion])
  useEffect(() => { if (!isAllWorks) return undefined; const track = trackRef.current; if (!track) return undefined; const speed = speedRef.current; const updateFlowRate = () => { flowRateRef.current = window.innerWidth < 768 ? 28 : window.innerWidth < 1024 ? 32 : 36 }; const resizeObserver = new ResizeObserver(refreshLoop); updateFlowRate(); refreshLoop(); resizeObserver.observe(track); window.addEventListener('resize', updateFlowRate, { passive: true }); const tick = (_time, deltaTime) => { if (!loopWidthRef.current || dragRef.current) return; xRef.current = wrapX(xRef.current - (flowRateRef.current * deltaTime / 1000 * speed.value)); gsap.set(track, { x: xRef.current, force3D: true }); const step = loopWidthRef.current / Math.max(filteredProjects.length, 1); const nextIndex = Math.floor((-xRef.current) / step) % Math.max(filteredProjects.length, 1); setActiveIndex((current) => current === nextIndex ? current : nextIndex) }; gsap.ticker.add(tick); return () => { resizeObserver.disconnect(); window.removeEventListener('resize', updateFlowRate); gsap.ticker.remove(tick); gsap.killTweensOf(speed) } }, [isAllWorks, filteredProjects.length, refreshLoop, wrapX])
  useEffect(() => { xRef.current = 0; loopWidthRef.current = 0; dragRef.current = null; interactionRef.current.dragging = false; requestAnimationFrame(() => { if (trackRef.current) gsap.set(trackRef.current, { x: 0, clearProps: isAllWorks ? '' : 'transform' }); refreshLoop() }) }, [filter, isAllWorks, refreshLoop])
  const move = (direction) => { if (!isAllWorks) return; const step = loopWidthRef.current / Math.max(filteredProjects.length, 1); xRef.current = wrapX(xRef.current - (direction * step)); gsap.set(trackRef.current, { x: xRef.current, force3D: true }); setActiveIndex((current) => (current + direction + filteredProjects.length) % filteredProjects.length) }
  const handlePointerDown = (event) => { if (!isAllWorks) return; dragRef.current = { x: event.clientX, startX: xRef.current, pointerId: event.pointerId }; draggedRef.current = false; interactionRef.current.dragging = false; syncMotion() }
  const handlePointerMove = (event) => { if (!isAllWorks || !dragRef.current) return; const distance = event.clientX - dragRef.current.x; if (Math.abs(distance) <= 6) return; if (!interactionRef.current.dragging) { interactionRef.current.dragging = true; draggedRef.current = true; event.currentTarget.setPointerCapture?.(event.pointerId); syncMotion() } xRef.current = wrapX(dragRef.current.startX + distance); gsap.set(trackRef.current, { x: xRef.current, force3D: true }) }
  const handlePointerUp = (event) => { if (!dragRef.current) return; const wasDragging = interactionRef.current.dragging; const distance = event.clientX - dragRef.current.x; if (wasDragging && Math.abs(distance) > 48) { const direction = distance < 0 ? 1 : -1; const step = loopWidthRef.current / Math.max(filteredProjects.length, 1); xRef.current = wrapX(dragRef.current.startX + distance - direction * step * .18); setActiveIndex((current) => (current + direction + filteredProjects.length) % filteredProjects.length) } dragRef.current = null; interactionRef.current.dragging = false; syncMotion(); if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); window.setTimeout(() => { draggedRef.current = false }, 0) }
  const handleFilter = (nextFilter) => { setFilter(nextFilter); setActiveIndex(0) }
  const renderCard = (project, index) => <button key={`${project.id ?? project.image ?? project.title}-${isAllWorks ? index : 'original'}`} type="button" className="portfolio-flow-card" onClick={() => { if (!draggedRef.current) onOpen(project) }} aria-label={`View ${project.title}`}><div className="portfolio-flow-image"><img src={project.image} alt={project.alt || `${project.title} — ${categoryFor(project)}`} loading={index < 4 ? 'eager' : 'lazy'} decoding="async" /><span className="portfolio-flow-view"><Eye size={15} /> View Project</span></div><div className="portfolio-flow-meta"><span>{categoryFor(project)}</span><strong>{project.title}</strong><ArrowUpRight size={17} /></div></button>
  return <div ref={sectionRef} className={`portfolio-slider ${isAllWorks ? 'is-flowing' : 'is-static'}`} onMouseEnter={() => { interactionRef.current.hover = true; syncMotion() }} onMouseLeave={() => { interactionRef.current.hover = false; syncMotion() }} onFocusCapture={() => { interactionRef.current.focus = true; syncMotion() }} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { interactionRef.current.focus = false; syncMotion() } }}><div className="portfolio-filter-row" role="tablist" aria-label="Artwork categories">{categories.map((category) => <button key={category} type="button" role="tab" aria-selected={filter === category} className={filter === category ? 'active' : ''} onClick={() => handleFilter(category)}>{category}</button>)}</div><div ref={stageRef} className={`portfolio-flow-stage ${isAllWorks ? 'is-flowing' : 'is-static'}`} tabIndex={isAllWorks ? '0' : undefined} aria-label={isAllWorks ? 'Continuously flowing artwork carousel' : `${filter} artwork gallery`} onKeyDown={isAllWorks ? (event) => { if (event.key === 'ArrowRight') move(1); if (event.key === 'ArrowLeft') move(-1) } : undefined} onPointerDown={isAllWorks ? handlePointerDown : undefined} onPointerMove={isAllWorks ? handlePointerMove : undefined} onPointerUp={isAllWorks ? handlePointerUp : undefined} onPointerCancel={isAllWorks ? handlePointerUp : undefined}><div ref={trackRef} className={`portfolio-flow-track ${isAllWorks ? 'is-flowing' : 'is-static'}`}>{(isAllWorks ? flowProjects : filteredProjects).map(renderCard)}</div></div>{isAllWorks && <><div className="portfolio-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous artwork"><ArrowLeft /> Previous</button><div className="portfolio-status"><span>{String(activeIndex + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}</span></div><button type="button" onClick={() => move(1)} aria-label="Next artwork">Next <ArrowRight /></button></div><p className="portfolio-hint">Drag to explore. Click to discover.</p></>}</div>
}

function ArtworkModal({ project, projectIndex, onClose, onNavigate }) { const closeRef = useRef(null); useEffect(() => { closeRef.current?.focus(); const onKey = (event) => { if (event.key === 'Escape') onClose(); if (event.key === 'ArrowRight') onNavigate(1); if (event.key === 'ArrowLeft') onNavigate(-1) }; document.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden'; return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' } }, [onClose, onNavigate]); return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`${project.title} artwork preview`} onMouseDown={(event) => event.target === event.currentTarget && onClose()}><div className="art-modal"><button ref={closeRef} className="modal-close" type="button" onClick={onClose} aria-label="Close artwork preview"><X /></button><div className="modal-image"><img src={project.image} alt={project.alt || `${project.title} — ${categoryFor(project)}`} decoding="async" /></div><div className="modal-info"><p className="eyebrow">{categoryFor(project)} <span>·</span> {String(projectIndex + 1).padStart(2, '0')} / {projects.length}</p><h2>{project.title}</h2><p>{projectDescription(project)}</p><p className="modal-project-detail"><strong>Artist</strong> Amalki Nayanathara</p><p className="modal-project-detail"><strong>Project type</strong> {categoryFor(project)}</p><div className="modal-controls"><button type="button" onClick={() => onNavigate(-1)} aria-label="Previous artwork"><ArrowLeft /> Previous Project</button><button type="button" onClick={() => onNavigate(1)} aria-label="Next artwork">Next Project <ArrowRight /></button></div></div></div></div> }

function App() { const [active, setActive] = useState('home'); const [selected, setSelected] = useState(null); useEffect(() => { const sections = navItems.map(([, id]) => document.getElementById(id)).filter(Boolean); const observers = sections.map((section) => new IntersectionObserver(([entry]) => entry.isIntersecting && setActive(section.id), { rootMargin: '-35% 0px -55% 0px' })); sections.forEach((section, index) => observers[index].observe(section)); const ctx = gsap.context(() => { const revealElements = gsap.utils.toArray('.reveal'); const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; gsap.set(revealElements, { opacity: 1, y: 0 }); if (!reducedMotion) revealElements.forEach((element) => gsap.fromTo(element, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .65, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 88%', once: true } })); requestAnimationFrame(() => ScrollTrigger.refresh()); }, document); return () => { observers.forEach((observer) => observer.disconnect()); ctx.revert() } }, []); const navigateProject = (direction) => { const currentIndex = projects.findIndex((project) => project.title === selected.title); setSelected(projects[(currentIndex + direction + projects.length) % projects.length]) }; return <><Background /><Navbar active={active} /><main>
    <PortfolioCoverHero onOpen={setSelected} />
    <section id="about" className="section-shell about-section"><div className="about-editorial-header reveal"><p className="eyebrow">ABOUT ME</p><span>BASED IN SRI LANKA</span></div><div className="about-upper-layout"><div className="about-profile reveal"><div className="about-profile-frame"><img src="/images/profile.jpg" alt="Amalki Nayanathara" decoding="async" /></div><span className="about-profile-caption"><strong>Amalki Nayanathara</strong><small>Graphic Designer & Digital Illustrator</small></span></div><div className="about-statement reveal"><p className="about-greeting">Hi, I'm</p><h2>Amalki Nayanathara<span>.</span></h2><p className="about-supporting-statement">A creative mind with a passion for visual storytelling.</p><div className="about-biography"><p>I'm a Sri Lankan Graphic Designer, Digital Illustrator and degree holder with three years of creative experience. I bring ideas to life through thoughtful design, expressive illustrations and meaningful visual storytelling.</p><p>My creative approach combines imagination, attention to detail and a love for cultural storytelling to create visuals that feel distinctive and memorable.</p></div><div className="about-philosophy"><span>MY DESIGN PHILOSOPHY</span><blockquote>"Great design is not just about how it looks, but how it makes people feel."</blockquote></div></div></div><div className="about-lower-layout"><div className="about-professional-cards reveal"><article><GraduationCap size={19} strokeWidth={1.6} /><span>EDUCATION</span><strong>Degree Holder</strong></article><article><BriefcaseBusiness size={19} strokeWidth={1.6} /><span>EXPERIENCE</span><strong>3 Years of Creative Experience</strong></article><article><MapPin size={19} strokeWidth={1.6} /><span>BASED IN</span><strong>Sri Lanka</strong></article></div><div className="about-approach reveal"><p>MY CREATIVE APPROACH</p><div>{['Visual Storytelling', 'Creative Thinking', 'Attention to Detail', 'Cultural Inspiration', 'Artistic Expression'].map((tag) => <span key={tag}>{tag}</span>)}</div></div><a className="button button-primary about-cta reveal" href="#contact">Let's Work Together <ArrowUpRight size={16} /></a></div></section>
    <section id="work" className="section-shell work-section"><SectionHeading eyebrow="SELECTED WORKS" title={<>A World of <em>Imagination.</em></>} copy="Explore my collection of illustrations, visual experiments and creative designs." /><PortfolioSlider onOpen={setSelected} viewerOpen={Boolean(selected)} /></section>
    <section id="services" className="section-shell services-section"><SectionHeading eyebrow="CREATIVE EXPERTISE" title={<>Creativity Without <em>Limits.</em></>} copy="Thoughtful design, distinctive illustrations and meaningful visual expression." /><ServiceList onOpen={setSelected} /></section>
    <section id="toolkit" className="section-shell toolkit-section"><div className="toolkit-heading reveal"><p className="eyebrow">THE CREATIVE TOOLKIT</p><h2>Tools behind <em>my creativity.</em></h2><p>The tools I use to transform imagination into meaningful visual experiences.</p></div><div className="toolkit-grid"><article className="reveal"><span className="tool-index">01 / DESIGN</span><ToolLogo kind="photoshop" label="Adobe Photoshop" /><h3>Adobe Photoshop</h3><p>Precision, creativity and visual expression.</p><div className="tool-capabilities"><span>Graphic Design</span><span>Digital Art</span><span>Photo Manipulation</span></div></article><article className="reveal"><span className="tool-index">02 / CREATE</span><ToolLogo kind="canva" label="Canva" /><h3>Canva</h3><p>Thoughtful layouts and compelling visual communication.</p><div className="tool-capabilities"><span>Visual Design</span><span>Creative Layouts</span></div></article><article className="reveal"><span className="tool-index">03 / ILLUSTRATE</span><ToolLogo kind="csp" label="Clip Studio Paint" /><h3>Clip Studio Paint <span>(CSP)</span></h3><p>Bringing characters and imagined worlds to life.</p><div className="tool-capabilities"><span>Digital Illustration</span><span>Character Design</span><span>Digital Painting</span></div></article></div><p className="toolkit-closing reveal">From concept to creation — precision in every detail.</p></section>
    <ContactSection />
  </main><footer className="footer"><a href="#home" className="footer-brand"><img src="/images/logo.png" alt="AMALKI" decoding="async" /><span>Design Beyond the Ordinary<br /><small>Graphic Designer & Digital Illustrator</small></span></a><p>© {new Date().getFullYear()} AMALKI. All rights reserved.</p><a href="#home" className="back-top">Back to top <ArrowUp size={16} /></a></footer>{selected && <ArtworkModal project={selected} projectIndex={projects.findIndex((project) => project.title === selected.title)} onClose={() => setSelected(null)} onNavigate={navigateProject} />}</> }

export default App
