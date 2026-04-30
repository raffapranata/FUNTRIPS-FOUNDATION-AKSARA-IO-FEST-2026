import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const navigationItems = ['Beranda', 'Layanan', 'Cek Status', 'Tentang Kami']

const walletCards = [
  {
    title: 'Buat Laporan',
    description: 'Laporkan masalah publik dengan alur yang jelas, bukti digital, dan progres yang bisa dipantau.',
    icon: 'report',
  },
  {
    title: 'Urus Administrasi',
    description: 'Ajukan layanan administrasi secara online agar proses lebih cepat, efisien, dan mudah dipahami.',
    icon: 'folder',
  },
  {
    title: 'Lihat Status',
    description: 'Pantau perkembangan layanan dan laporan secara real-time dalam satu dashboard terpadu.',
    icon: 'status',
  },
]

const footerLinks = ['Beranda', 'Layanan', 'Cek Status', 'Tentang Kami', 'Privasi', 'Bantuan', 'Keamanan', 'Status Sistem']

const Icon = ({ name }) => {
  switch (name) {
    case 'menu':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
          <path d="M4 12h16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
          <path d="M4 17h16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      )
    case 'close':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
          <path d="M18 6 6 18" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      )
    case 'card':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="6" width="17" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M3.5 10h17" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      )
    case 'wallet':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5.5 7.5h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
          <path d="M5.5 9V7a2 2 0 0 1 2-2h7" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          <circle cx="15.5" cy="13" r="1" fill="currentColor" />
        </svg>
      )
    case 'bank':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9.5 12 5l8 4.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          <path d="M6.5 10.5V17M10 10.5V17M14 10.5V17M17.5 10.5V17M4.5 18.5h15" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      )
    case 'report':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 4.5h6a2 2 0 0 1 2 2v1h1.5a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2H7v-1a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          <path d="M9 7.5h6M8 12h8M8 15.5h5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      )
    case 'folder':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h4l2 2h6A2.5 2.5 0 0 1 20.5 10.5v6A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5v-8Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          <path d="M3.5 10.5h17" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      )
    case 'status':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 12.5 10.8 15l4.8-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      )
    default:
      return null
  }
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const randomBetween = (min, max) => min + Math.random() * (max - min)

const InteractiveServiceRays = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) {
      return undefined
    }

    const ctx = canvas.getContext('2d')

    if (!ctx) {
      return undefined
    }

    const section = canvas.closest('.payflow-security') || canvas.parentElement || canvas

    let width = 0
    let height = 0
    let dpr = 1
    let animationId = null
    let isVisible = true
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const targetMouse = { x: 0, y: 0 }
    const mouse = { x: 0, y: 0 }

    let rays = []

    const createRays = () => {
      const rayCount = window.innerWidth < 640 ? 56 : window.innerWidth < 1024 ? 90 : 120

      rays = Array.from({ length: rayCount }, (_, index) => {
        const angleStart = (205 * Math.PI) / 180
        const angleEnd = (335 * Math.PI) / 180

        return {
          angle: randomBetween(angleStart, angleEnd),
          length: randomBetween(height * 0.36, height * 1.08),
          opacity: randomBetween(0.08, 0.34),
          thickness: randomBetween(0.55, 1.25),
          dotSize: randomBetween(1, 2.4),
          speed: randomBetween(0.00055, 0.0018),
          phase: randomBetween(0, Math.PI * 2),
          drift: randomBetween(-0.018, 0.018),
          brightnessBoost: index % 9 === 0 ? randomBetween(0.12, 0.22) : 0,
        }
      })
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()

      width = Math.max(rect.width, 1)
      height = Math.max(rect.height, 1)

      dpr = Math.min(window.devicePixelRatio || 1, 1.5)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      createRays()
    }

    const onPointerMove = (event) => {
      const rect = section.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height

      targetMouse.x = clamp((x - 0.5) * 2, -1, 1)
      targetMouse.y = clamp((y - 0.5) * 2, -1, 1)
    }

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)

      mouse.x += (targetMouse.x - mouse.x) * 0.045
      mouse.y += (targetMouse.y - mouse.y) * 0.045

      const originX = width * 0.54
      const originY = height + 8

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'

      const glow = ctx.createRadialGradient(originX, originY, 0, originX, originY, height * 0.82)

      glow.addColorStop(0, 'rgba(255,255,255,0.36)')
      glow.addColorStop(0.18, 'rgba(191,219,254,0.18)')
      glow.addColorStop(0.42, 'rgba(96,165,250,0.08)')
      glow.addColorStop(1, 'rgba(255,255,255,0)')

      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      rays.forEach((ray, index) => {
        const wave = reducedMotion ? 0 : Math.sin(time * ray.speed + ray.phase)
        const angle = ray.angle + ray.drift + mouse.x * 0.06 + wave * 0.012
        const length = ray.length + mouse.y * 20 + wave * 8

        const endX = originX + Math.cos(angle) * length + mouse.x * 42
        const endY = originY + Math.sin(angle) * length + mouse.y * 24

        const opacity = clamp(ray.opacity + ray.brightnessBoost + wave * 0.025, 0.04, 0.54)

        const gradient = ctx.createLinearGradient(originX, originY, endX, endY)
        gradient.addColorStop(0, `rgba(255,255,255,${opacity * 0.06})`)
        gradient.addColorStop(0.22, `rgba(255,255,255,${opacity * 0.2})`)
        gradient.addColorStop(1, `rgba(255,255,255,${opacity})`)

        ctx.beginPath()
        ctx.moveTo(originX, originY)
        ctx.lineTo(endX, endY)
        ctx.strokeStyle = gradient
        ctx.lineWidth = ray.thickness
        ctx.stroke()

        if (index % 2 === 0) {
          ctx.beginPath()
          ctx.arc(endX, endY, ray.dotSize, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255,255,255,${clamp(opacity + 0.12, 0, 0.68)})`
          ctx.fill()
        }

        if (index % 7 === 0) {
          const mid = 0.45 + wave * 0.08
          const dotX = originX + (endX - originX) * mid
          const dotY = originY + (endY - originY) * mid

          ctx.beginPath()
          ctx.arc(dotX, dotY, ray.dotSize * 0.68, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255,255,255,${opacity * 0.48})`
          ctx.fill()
        }
      })

      ctx.restore()

      if (isVisible) {
        animationId = window.requestAnimationFrame(draw)
      }
    }

    const start = () => {
      if (!animationId) {
        animationId = window.requestAnimationFrame(draw)
      }
    }

    const stop = () => {
      if (animationId) {
        window.cancelAnimationFrame(animationId)
        animationId = null
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting

        if (isVisible) {
          start()
        } else {
          stop()
        }
      },
      { threshold: 0.08 }
    )

    resize()
    start()

    observer.observe(section)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return <canvas ref={canvasRef} className="interactive-rays" />
}

const DashboardUtama = () => {
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobileMenu = () => setMobileOpen(false)

  return (
    <div className="payflow-page">
      <header className="payflow-header">
        <div className="payflow-container payflow-nav-wrap">
          <div className="payflow-brand-row">
            <a href="#hero" className="payflow-brand" onClick={closeMobileMenu} aria-label="Aksara">
              <img src="/images/Logo Aksara APK V2.jpeg" alt="Aksara" className="payflow-brand-logo" />
            </a>

            <button
              type="button"
              className="payflow-menu-toggle"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((value) => !value)}
            >
              <Icon name={mobileOpen ? 'close' : 'menu'} />
            </button>
          </div>

          <div className={`payflow-nav-panel ${mobileOpen ? 'is-open' : ''}`.trim()}>
            <nav className="payflow-nav" aria-label="Primary navigation">
              {navigationItems.map((item) => (
                <a
                  key={item}
                  href={
                    item === 'Beranda'
                      ? '#hero'
                      : item === 'Layanan'
                        ? '#wallet'
                        : item === 'Cek Status'
                          ? '#security'
                          : '#secure-way'
                  }
                  className="payflow-nav-link"
                  onClick={closeMobileMenu}
                >
                  {item}
                </a>
              ))}
            </nav>

            <div className="payflow-nav-actions">
              <Link to="/masuk" className="payflow-login-link" onClick={closeMobileMenu}>
                Masuk
              </Link>
              <Link to="/daftar" className="payflow-button payflow-button-primary" onClick={closeMobileMenu}>
                Daftar
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="payflow-hero" id="hero">
          <div className="payflow-container payflow-hero-grid">
            <div className="payflow-hero-copy">
              <h1>Laporkan, Urus, dan Pantau Layanan Publik dengan Mudah</h1>
              <p>
                Aksara membantu masyarakat menyampaikan laporan, mengurus administrasi, dan
                memantau tindak lanjut layanan publik secara lebih jelas, cepat, dan transparan.
              </p>

              <div className="payflow-hero-actions">
                <a href="#secure-way" className="payflow-button payflow-button-primary">
                  Buat Laporan
                </a>
                <a href="#security" className="payflow-button payflow-button-secondary">
                  Cek Status
                </a>
              </div>
            </div>

            <div className="payflow-hero-visual" aria-hidden="true">
              <div className="payflow-hero-glow"></div>
              <img
                src="/images/UI Dashboard Utama.png"
                alt="Dashboard layanan publik Aksara"
                className="payflow-hero-image"
              />
            </div>
          </div>
        </section>

        <section className="payflow-highlight" id="secure-way">
          <div className="payflow-container payflow-highlight-inner">
            <span className="payflow-eyebrow">LAYANAN PUBLIK DIGITAL</span>
            <h2>Satu platform untuk berbagai kebutuhan layanan publik.</h2>
            <p>
              Aksara memusatkan pelaporan, administrasi, pemantauan status, dan partisipasi warga
              dalam satu pengalaman yang sederhana.
            </p>
            <a href="#wallet" className="payflow-button payflow-button-primary">
              Mulai Gunakan Aksara
            </a>
          </div>
        </section>

        <section className="payflow-wallet" id="wallet">
          <div className="payflow-container">
            <div className="payflow-section-heading">
              <h2>Layanan utama Aksara</h2>
            </div>

            <div className="payflow-wallet-grid">
              {walletCards.map((card) => (
                <article key={card.title} className="payflow-card">
                  <div className="payflow-card-icon">
                    <Icon name={card.icon} />
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>

            <div className="payflow-wallet-action">
              <a href="#security" className="payflow-button payflow-button-secondary payflow-button-pill">
                Lihat Semua Layanan
              </a>
            </div>
          </div>
        </section>

        <section className="payflow-security" id="security">
          <div className="payflow-security-rays-layer" aria-hidden="true">
            <InteractiveServiceRays />
          </div>

          <div className="payflow-container payflow-security-grid">
            <div className="payflow-security-copy">
              <h2>Transparansi layanan yang selalu terpantau</h2>
              <p>
                Setiap laporan dan permohonan dapat dipantau melalui status yang jelas, notifikasi
                real-time, dan alur layanan yang mudah dipahami.
              </p>

              <a href="#footer" className="payflow-button payflow-button-dark-outline">
                Pelajari Alur Layanan
              </a>
            </div>

            <div className="payflow-security-visual-slot" aria-hidden="true"></div>
          </div>
        </section>
      </main>

      <footer className="payflow-footer" id="footer">
        <div className="payflow-container payflow-footer-grid">
          <div className="payflow-footer-brand">
            <span className="payflow-footer-logo">
              <img src="/images/Logo Aksara APK V2.jpeg" alt="Aksara" className="payflow-footer-logo-image" />
            </span>
            <p>© 2026 FUNTRIPS FOUNDATION, Aksara.</p>
              <p>Aspirasi | Layanan | Solusi.</p>
          </div>

          <div className="payflow-footer-links">
            {footerLinks.map((item) => (
              <a
                key={item}
                href={
                  item === 'Beranda'
                    ? '#hero'
                    : item === 'Layanan'
                      ? '#wallet'
                      : item === 'Cek Status' || item === 'Keamanan' || item === 'Status Sistem'
                        ? '#security'
                        : '#secure-way'
                }
                className="payflow-footer-link"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}

export default DashboardUtama
