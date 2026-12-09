import './index.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { skills, articles, certificates, socials } from './data.js'
import { education } from './data/education.js'
import { projectCategories } from './data/projects.js'
import { createProjectsDisintegration } from './projectsDisintegration.js'
import { renderProjectsShowcase, initProjectsArchive } from './projectsArchive.js'
import { renderDirectoryView, initDirectoryView } from './projectsDirectory.js'
import { renderSkillsSection } from './skillsMarquee.js'

gsap.registerPlugin(ScrollTrigger)

const DEFAULT_TITLE = 'Hulwah — Web Portfolio'

const icon = (name) => {
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M7 17 17 7M8 7h9v9"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`
}

const renderProjectsPixelParticles = () => {
  const particles = []
  const clusters = [
    { x: 0.11, y: 0.22, spreadX: 0.085, spreadY: 0.075, count: 14 },
    { x: 0.89, y: 0.24, spreadX: 0.075, spreadY: 0.085, count: 14 },
    { x: 0.14, y: 0.77, spreadX: 0.095, spreadY: 0.07, count: 13 },
    { x: 0.88, y: 0.76, spreadX: 0.08, spreadY: 0.09, count: 13 },
    { x: 0.055, y: 0.51, spreadX: 0.025, spreadY: 0.13, count: 7 },
    { x: 0.945, y: 0.52, spreadX: 0.025, spreadY: 0.13, count: 7 },
  ]
  const colors = ['pink', 'mint', 'blush', 'paper']
  let seed = 0x51f15e
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let value = seed
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }

  clusters.forEach((cluster) => {
    for (let i = 0; i < cluster.count; i += 1) {
      particles.push({
        x: cluster.x + (random() - 0.5) * cluster.spreadX * 2,
        y: cluster.y + (random() - 0.5) * cluster.spreadY * 2,
      })
    }
  })
  const isolates = [[0.04, 0.49], [0.95, 0.45], [0.34, 0.17], [0.68, 0.84], [0.27, 0.9], [0.76, 0.12]]
  isolates.forEach(([x, y]) => particles.push({ x, y }))

  return particles
    .map((particle, index) => {
      const size = Math.round(3 + random() * 7)
      const dx = ((random() - 0.5) * 0.2).toFixed(3)
      const dy = ((random() - 0.5) * 0.2).toFixed(3)
      const rotation = Math.round((random() - 0.5) * 100)
      const scale = (0.2 + random() * 0.35).toFixed(2)
      const delay = (random() * 0.11).toFixed(3)
      const color = colors[Math.floor(random() * colors.length)]
      return `<span class="projects-intro__particle projects-intro__particle--${color}" style="--particle-x:${(particle.x * 100).toFixed(2)}%;--particle-y:${(particle.y * 100).toFixed(2)}%;--particle-size:${size}px" data-dx="${dx}" data-dy="${dy}" data-rotation="${rotation}" data-scale="${scale}" data-delay="${delay}" aria-hidden="true"></span>`
    })
    .join('')
}

const initCodeSymbolField = (section, { heading = null } = {}) => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (!section || !finePointer.matches || reducedMotion.matches) return () => {}

  const layer = document.createElement('div')
  layer.className = 'code-symbol-field'
  layer.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.className = 'code-symbol-field__canvas'
  layer.append(canvas)
  const layerHost = heading?.closest('.projects-intro') || section
  layerHost.append(layer)

  const symbols = '#$%*<>?/{ }[]!+=&^~;:'.replaceAll(' ', '')
  const backing = document.createElement('canvas')
  const context = canvas.getContext('2d', { alpha: true })
  const backingContext = backing.getContext('2d', { alpha: true })
  let width = 0
  let height = 0
  let pixelRatio = 1
  let previousRect = null
  let pointer = null
  let frame = 0
  let seed = heading ? 0x35a17 : 0x91c4d
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  const generateTexture = () => {
    const bounds = layer.getBoundingClientRect()
    const nextWidth = Math.max(1, bounds.width)
    const nextHeight = Math.max(1, bounds.height)
    const nextPixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    if (nextWidth === width && nextHeight === height && nextPixelRatio === pixelRatio) return
    width = nextWidth
    height = nextHeight
    pixelRatio = nextPixelRatio
    const pixelWidth = Math.round(width * pixelRatio)
    const pixelHeight = Math.round(height * pixelRatio)
    canvas.width = backing.width = pixelWidth
    canvas.height = backing.height = pixelHeight
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.setTransform(1, 0, 0, 1, 0, 0)
    backingContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    backingContext.clearRect(0, 0, width, height)

    seed = ((Math.round(width) * 73856093) ^ (Math.round(height) * 19349663) ^ (heading ? 0x35a17 : 0x91c4d)) >>> 0
    const density = Math.ceil(width * height / 125)
    const count = Math.min(16000, density)
    backingContext.textAlign = 'center'
    backingContext.textBaseline = 'middle'
    backingContext.fillStyle = heading ? '#eacbd0' : '#d08a99'
    for (let index = 0; index < count; index += 1) {
      const x = random() * width
      const y = random() * height
      const size = 8 + random() * 4
      const rotation = (random() - 0.5) * 0.34
      const character = symbols[Math.floor(random() * symbols.length)]
      backingContext.save()
      backingContext.translate(x, y)
      backingContext.rotate(rotation)
      backingContext.globalAlpha = 0.8 + random() * 0.2
      backingContext.font = `300 ${size.toFixed(1)}px "IBM Plex Mono", monospace`
      backingContext.fillText(character, 0, 0)
      backingContext.restore()
    }
    previousRect = null
    context.clearRect(0, 0, pixelWidth, pixelHeight)
  }

  const revealAtPointer = () => {
    frame = 0
    if (!pointer) return
    const radius = 50
    if (previousRect) {
      context.clearRect(previousRect.left * pixelRatio, previousRect.top * pixelRatio,
        previousRect.width * pixelRatio, previousRect.height * pixelRatio)
    }
    const left = Math.max(0, pointer.x - radius)
    const top = Math.max(0, pointer.y - radius)
    const right = Math.min(width, pointer.x + radius)
    const bottom = Math.min(height, pointer.y + radius)
    const rect = { left, top, width: right - left, height: bottom - top }
    const pxLeft = left * pixelRatio
    const pxTop = top * pixelRatio
    const pxWidth = rect.width * pixelRatio
    const pxHeight = rect.height * pixelRatio
    context.clearRect(pxLeft, pxTop, pxWidth, pxHeight)
    context.drawImage(backing, pxLeft, pxTop, pxWidth, pxHeight, pxLeft, pxTop, pxWidth, pxHeight)
    const centerX = pointer.x * pixelRatio
    const centerY = pointer.y * pixelRatio
    const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * pixelRatio)
    gradient.addColorStop(0, 'rgba(0,0,0,1)')
    gradient.addColorStop(0.68, 'rgba(0,0,0,1)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    context.globalCompositeOperation = 'destination-in'
    context.fillStyle = gradient
    context.fillRect(pxLeft, pxTop, pxWidth, pxHeight)
    context.globalCompositeOperation = 'source-over'
    previousRect = rect
  }

  const onMove = (event) => {
    if (heading) {
      const titleBounds = heading.getBoundingClientRect()
      if (event.clientX < titleBounds.left - 90 || event.clientX > titleBounds.right + 90 ||
          event.clientY < titleBounds.top - 70 || event.clientY > titleBounds.bottom + 70) {
        pointer = null
        if (previousRect) {
          context.clearRect(previousRect.left * pixelRatio, previousRect.top * pixelRatio,
            previousRect.width * pixelRatio, previousRect.height * pixelRatio)
          previousRect = null
        }
        if (frame) cancelAnimationFrame(frame)
        frame = 0
        return
      }
    }
    const bounds = layer.getBoundingClientRect()
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    if (!frame) frame = requestAnimationFrame(revealAtPointer)
  }

  const onLeave = () => {
    pointer = null
    cancelAnimationFrame(frame)
    frame = 0
    if (previousRect) {
      context.clearRect(previousRect.left * pixelRatio, previousRect.top * pixelRatio,
        previousRect.width * pixelRatio, previousRect.height * pixelRatio)
      previousRect = null
    }
  }
  const resizeObserver = new ResizeObserver(generateTexture)
  resizeObserver.observe(layerHost)
  window.addEventListener('resize', generateTexture, { passive: true })
  generateTexture()
  section.addEventListener('pointermove', onMove, { passive: true })
  section.addEventListener('pointerleave', onLeave)
  const onPreferenceChange = () => { if (reducedMotion.matches || !finePointer.matches) cleanup() }
  finePointer.addEventListener?.('change', onPreferenceChange)
  reducedMotion.addEventListener?.('change', onPreferenceChange)
  const cleanup = () => {
    cancelAnimationFrame(frame)
    section.removeEventListener('pointermove', onMove)
    section.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('resize', generateTexture)
    resizeObserver.disconnect()
    finePointer.removeEventListener?.('change', onPreferenceChange)
    reducedMotion.removeEventListener?.('change', onPreferenceChange)
    layer.remove()
  }
  return cleanup
}

const initHeroIdCard = (hero) => {
  const card = hero?.querySelector('.hero__portrait-frame')
  const svg = hero?.querySelector('.hero-lanyard')
  const ribbons = svg ? [...svg.querySelectorAll('.hero-lanyard__ribbon')] : []
  const anchor = svg?.querySelector('.hero-lanyard__anchor')
  if (!hero || !card || !svg || !anchor || !ribbons.length) return () => {}

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const smallScreen = window.matchMedia('(max-width: 720px)')
  let x = 0
  let y = 0
  let velocityX = 0
  let velocityY = 0
  let rotation = 0
  let rotationVelocity = 0
  let targetX = 0
  let targetY = 0
  let pointerStartX = 0
  let pointerStartY = 0
  let lastPointerX = 0
  let lastPointerY = 0
  let lastPointerTime = 0
  let dragStartX = 0
  let dragStartY = 0
  let pointerId = null
  let dragging = false
  let frame = 0
  let active = false
  let inView = true
  let previousTime = 0
  let anchorX = 0
  let homeY = 150
  let strapFlex = 0
  let strapFlexVelocity = 0

  const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value))
  const getTopCenter = () => {
    const rect = card.getBoundingClientRect()
    const width = card.offsetWidth
    const height = card.offsetHeight
    const cosine = Math.cos(rotation)
    const sine = Math.sin(rotation)
    return {
      x: rect.left + width * 0.5 * Math.abs(cosine) + height * Math.abs(sine),
      y: rect.top + width * 0.5 * Math.abs(sine),
    }
  }
  const measure = () => {
    const heroBounds = hero.getBoundingClientRect()
    const width = Math.max(1, hero.clientWidth)
    const height = Math.max(1, hero.clientHeight)
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
    const point = getTopCenter()
    if (!dragging) {
      anchorX = point.x - heroBounds.left - x
      homeY = Math.max(100, point.y - heroBounds.top - y)
    }
    render()
  }

  const render = () => {
    const heroBounds = hero.getBoundingClientRect()
    const point = getTopCenter()
    const endX = point.x - heroBounds.left
    const endY = Math.max(8, point.y - heroBounds.top)
    const bend = strapFlex
    const dx = endX - anchorX
    const path = `M ${anchorX} 0 C ${anchorX + dx * 0.22 + bend} ${endY * 0.32}, ${anchorX + dx * 0.78 + bend} ${endY * 0.7}, ${endX} ${endY}`
    ribbons.forEach((ribbon) => ribbon.setAttribute('d', path))
    anchor.setAttribute('cx', `${anchorX}`)
    card.style.setProperty('--id-drag-x', `${x.toFixed(2)}px`)
    card.style.setProperty('--id-drag-y', `${y.toFixed(2)}px`)
    card.style.setProperty('--id-drag-angle', `${rotation.toFixed(4)}rad`)
  }

  const animate = (now) => {
    frame = 0
    if (!active || document.hidden || reducedMotion.matches) return
    const dt = previousTime ? Math.min((now - previousTime) / 1000, 0.032) : 1 / 60
    previousTime = now
    const maxX = smallScreen.matches ? 118 : 275
    const maxY = smallScreen.matches ? 138 : 235
    if (dragging) {
      velocityX += ((targetX - x) * 92 - velocityX * 19) * dt
      velocityY += ((targetY - y) * 82 - velocityY * 18) * dt
    } else {
      velocityX += (-(1450 / Math.max(homeY, 120)) * x - velocityX * 1.65) * dt
      const pendulumDrop = (x * x) / (2 * Math.max(homeY, 120))
      velocityY += ((pendulumDrop - y) * 62 - velocityY * 7.2) * dt
    }
    x = clamp(x + velocityX * dt, -maxX, maxX)
    y = clamp(y + velocityY * dt, -maxY, maxY)
    const targetFlex = clamp(velocityX * 0.09 + (dragging ? (targetX - x) * 0.12 : x * 0.025), -38, 38)
    strapFlexVelocity += ((targetFlex - strapFlex) * 44 - strapFlexVelocity * 11) * dt
    strapFlex += strapFlexVelocity * dt
    const targetRotation = clamp(Math.atan2(x, Math.max(80, homeY + y)) * 0.52 + velocityX * 0.018, smallScreen.matches ? -0.18 : -0.26, smallScreen.matches ? 0.18 : 0.26)
    rotationVelocity += ((targetRotation - rotation) * 70 - rotationVelocity * 15) * dt
    rotation += rotationVelocity * dt
    render()
    frame = requestAnimationFrame(animate)
  }

  const start = () => {
    if (reducedMotion.matches || document.hidden || !inView || active) return
    active = true
    previousTime = 0
    frame = requestAnimationFrame(animate)
  }
  const setReducedMotion = () => {
    if (reducedMotion.matches) {
      dragging = false
      pointerId = null
      card.classList.remove('is-dragging')
      active = false
      cancelAnimationFrame(frame)
      frame = 0
      x = y = velocityX = velocityY = rotation = rotationVelocity = 0
      strapFlex = strapFlexVelocity = 0
      targetX = targetY = 0
      render()
    } else start()
  }

  const onPointerDown = (event) => {
    if (reducedMotion.matches) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    dragging = true
    pointerId = event.pointerId
    pointerStartX = event.clientX
    pointerStartY = event.clientY
    lastPointerX = event.clientX
    lastPointerY = event.clientY
    lastPointerTime = performance.now()
    dragStartX = x
    dragStartY = y
    targetX = x
    targetY = y
    card.classList.add('is-dragging')
    card.setPointerCapture?.(pointerId)
    event.preventDefault()
    start()
  }
  const onPointerMove = (event) => {
    if (!dragging || event.pointerId !== pointerId) return
    const maxX = smallScreen.matches ? 118 : 275
    const maxY = smallScreen.matches ? 138 : 235
    targetX = clamp(dragStartX + event.clientX - pointerStartX, -maxX, maxX)
    targetY = clamp(dragStartY + event.clientY - pointerStartY, -maxY, maxY)
    const now = performance.now()
    const sampleSeconds = Math.max(0.008, (now - lastPointerTime) / 1000)
    const velocityCap = smallScreen.matches ? 760 : 1250
    const pointerVelocityX = clamp((event.clientX - lastPointerX) / sampleSeconds, -velocityCap, velocityCap)
    const pointerVelocityY = clamp((event.clientY - lastPointerY) / sampleSeconds, -velocityCap, velocityCap)
    velocityX = velocityX * 0.72 + pointerVelocityX * 0.28
    velocityY = velocityY * 0.72 + pointerVelocityY * 0.28
    lastPointerX = event.clientX
    lastPointerY = event.clientY
    lastPointerTime = now
    event.preventDefault()
  }
  const releasePointer = (event) => {
    if (!dragging || (event?.pointerId != null && event.pointerId !== pointerId)) return
    dragging = false
    pointerId = null
    targetX = targetY = 0
    card.classList.remove('is-dragging')
    start()
  }
  const onVisibilityChange = () => {
    if (document.hidden) {
      dragging = false
      pointerId = null
      targetX = targetY = 0
      card.classList.remove('is-dragging')
      active = false
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
    } else start()
  }
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
    if (inView) start()
    else {
      active = false
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
    }
  })
  intersectionObserver.observe(hero)
  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(hero)
  resizeObserver.observe(card)
  window.addEventListener('resize', measure, { passive: true })
  card.addEventListener('pointerdown', onPointerDown)
  card.addEventListener('pointermove', onPointerMove)
  card.addEventListener('pointerup', releasePointer)
  card.addEventListener('pointercancel', releasePointer)
  card.addEventListener('lostpointercapture', releasePointer)
  document.addEventListener('visibilitychange', onVisibilityChange)
  reducedMotion.addEventListener?.('change', setReducedMotion)
  if (!reducedMotion.matches) x = (hero.clientHeight * 0.012)
  measure()
  start()

  return () => {
    active = false
    cancelAnimationFrame(frame)
    intersectionObserver.disconnect()
    resizeObserver.disconnect()
    window.removeEventListener('resize', measure)
    card.removeEventListener('pointerdown', onPointerDown)
    card.removeEventListener('pointermove', onPointerMove)
    card.removeEventListener('pointerup', releasePointer)
    card.removeEventListener('pointercancel', releasePointer)
    card.removeEventListener('lostpointercapture', releasePointer)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    reducedMotion.removeEventListener?.('change', setReducedMotion)
  }
}

const skillRow = (items, reverse = false) => `
  <div class="marquee ${reverse ? 'marquee--reverse' : ''}" aria-label="Technology skills">
    <div class="marquee__track">
      ${[...items, ...items].map((skill) => `
        <div class="skill" ${skill.name === 'HTML5' ? '' : 'aria-hidden="true"'}>
          <span class="skill__mark">${skill.mark}</span><span>${skill.name}</span>
        </div>`).join('')}
    </div>
  </div>`

const educationCard = (entry, index) => `
  <article class="education-card reveal">
    <div class="education-card__marker" aria-hidden="true">
      ${entry.logo ? `<img src="${entry.logo}" alt="" width="${entry.logo.includes('pkbm') ? 446 : 330}" height="${entry.logo.includes('pkbm') ? 382 : 306}" loading="lazy" decoding="async" />` : `<span class="pixel-cap"><i></i></span>`}
    </div>
    <div class="education-card__content">
      <div class="education-card__topline">
        <span class="mono">ARCHIVE / ${String(index + 1).padStart(2, '0')}</span>
        <span class="education-card__years">${entry.startYear} — ${entry.endYear}</span>
      </div>
      <h3>${entry.institution}</h3>
      <p class="education-card__degree">${entry.level}</p>
      <p class="education-card__field">${entry.field}</p>
      ${entry.description ? `<p class="education-card__description">${entry.description}</p>` : ''}
      <span class="education-card__badge" aria-hidden="true">✦</span>
    </div>
  </article>`

const certificateCard = (cert, index, shouldReveal = false) => `
  <button class="certificate${shouldReveal ? ' reveal reveal--certificate' : ''}" data-certificate="${index}" aria-label="Preview ${cert.name} certificate">
    <span class="certificate__image ${cert.url ? 'certificate__image--custom' : `art-crop ${cert.crop}`}">
      ${cert.url ? `<img src="${cert.url}" alt="" width="${cert.width}" height="${cert.height}" loading="lazy" decoding="async">` : ''}
      <span>${icon('plus')}</span>
    </span>
    <span class="certificate__info">
      <span class="mono">CERT / ${String(index + 1).padStart(2, '0')}</span>
      <strong>${cert.name}</strong>
      <small>${cert.issuer} · ${cert.date}</small>
    </span>
  </button>`

const certificateMarquee = (items, reverse = false) => `
  <div class="certificate-marquee ${reverse ? 'certificate-marquee--reverse' : ''}" aria-label="${reverse ? 'Reverse' : 'Forward'} certificate archive">
    <div class="certificate-marquee__track">
      ${[...items, ...items].map((cert, position) => certificateCard(cert, certificates.indexOf(cert), position < 3)).join('')}
    </div>
  </div>`

const updateNavbarLiquid = (header, scrollY, progressOverride = null) => {
  const svg = header.querySelector('.site-header__liquid')
  const path = header.querySelector('.site-header__shape')
  const content = header.querySelector('.site-header__content')
  if (!svg || !path || !content) return

  // Match the SVG's actual containing block. innerWidth can include a
  // scrollbar gutter, while the fixed header is sized to the layout viewport.
  const width = header.clientWidth || document.documentElement.clientWidth
  const mobile = window.matchMedia('(max-width: 760px)').matches
  const height = mobile ? 62 : 72
  const floatTop = mobile ? 20 : 24
  const startWidth = mobile ? Math.max(0, width - 32) : Math.min(width - 48, 1120)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const progress = progressOverride ?? (reduceMotion ? (scrollY > 12 ? 1 : 0) : Math.max(0, Math.min(1, scrollY / 120)))
  const smooth = (value) => {
    const t = Math.max(0, Math.min(1, value))
    return t * t * (3 - 2 * t)
  }
  const centerAttach = smooth(progress / 0.27)
  const spread = smooth((progress - 0.18) / 0.82)
  const left = ((width - startWidth) / 2) * (1 - spread)
  const right = width - left
  const radius = (height / 2) * (1 - spread)
  const edgeTop = floatTop * (1 - spread)
  const centerTop = floatTop * (1 - centerAttach)
  const stretchedHeight = height + Math.sin(progress * Math.PI) * (mobile ? 3 : 5)
  const bottom = edgeTop + stretchedHeight
  const center = width / 2
  const leftSpan = center - (left + radius)
  const rightSpan = (right - radius) - center
  const svgHeight = mobile ? 100 : 112

  svg.setAttribute('viewBox', `0 0 ${width} ${svgHeight}`)
  svg.style.height = `${svgHeight}px`
  content.style.top = `${edgeTop}px`
  path.setAttribute('d', [
    `M ${left + radius} ${edgeTop}`,
    `C ${left + radius + leftSpan * 0.42} ${edgeTop}, ${center - leftSpan * 0.17} ${centerTop}, ${center} ${centerTop}`,
    `C ${center + rightSpan * 0.17} ${centerTop}, ${right - radius - rightSpan * 0.42} ${edgeTop}, ${right - radius} ${edgeTop}`,
    `C ${right - radius + radius * 0.55} ${edgeTop}, ${right} ${edgeTop + radius * 0.45}, ${right} ${edgeTop + radius}`,
    `L ${right} ${bottom - radius}`,
    `Q ${right} ${bottom} ${right - radius} ${bottom}`,
    `L ${left + radius} ${bottom}`,
    `Q ${left} ${bottom} ${left} ${bottom - radius}`,
    `L ${left} ${edgeTop + radius}`,
    `C ${left} ${edgeTop + radius * 0.45}, ${left + radius * 0.45} ${edgeTop}, ${left + radius} ${edgeTop}`,
    'Z',
  ].join(' '))
}

const renderHomeHtml = () => `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <svg class="site-header__liquid" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 112"><path class="site-header__shape"></path></svg>
    <div class="site-header__content">
    <a class="brand" href="#home" aria-label="Hulwah, home">HULWAH<span>®</span></a>
    <nav class="desktop-nav" aria-label="Main navigation">
      ${['About', 'Projects', 'Writing', 'Certificates', 'Contact'].map((item) => `<a href="#${item.toLowerCase()}">${item}</a>`).join('')}
      <span class="desktop-nav__marker" aria-hidden="true"></span>
    </nav>
    <div class="availability"><i></i> Open to opportunities</div>
    <button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span><span class="sr-only">Menu</span></button>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
      ${['About', 'Projects', 'Writing', 'Certificates', 'Contact'].map((item, index) => `<a href="#${item.toLowerCase()}"><span>0${index + 1}</span>${item}</a>`).join('')}
    </nav>
    </div>
  </header>

  <main id="main">
    <section class="hero" id="home">
      <svg class="hero-lanyard" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 760">
        <path class="hero-lanyard__ribbon hero-lanyard__ribbon--shadow"></path>
        <path class="hero-lanyard__ribbon hero-lanyard__ribbon--base"></path>
        <path class="hero-lanyard__ribbon hero-lanyard__ribbon--weave"></path>
        <path class="hero-lanyard__ribbon hero-lanyard__ribbon--stitch"></path>
        <circle class="hero-lanyard__anchor" cy="6" r="6"></circle>
      </svg>
      <div class="container">
        <div class="hero__grid">
          <div class="hero__copy">
            <p class="hero__hello reveal">Hello, traveler. I'm</p>
            <h1 aria-label="Gisella"><span class="hero-word">HULWAH.</span></h1>
            <p class="hero__role reveal">Creative Developer, Digital Explorer <i>&</i> Storyteller.</p>
            <p class="hero__description reveal">I build digital experiences, explore creative technology, and turn ideas into meaningful things.</p>
            <div class="hero__actions reveal">
              <a class="button button--dark" href="#projects">Explore my work ${icon('arrow')}</a>
              <a class="button button--line" href="#contact">Let's connect ${icon('arrow')}</a>
            </div>
            <div class="hero__status mono reveal"><span></span> Open to opportunities</div>
          </div>
          <div class="hero__portrait-wrap reveal">
            <div class="pixel-cloud pixel-cloud--one" aria-hidden="true"></div>
            <div class="pixel-cloud pixel-cloud--two" aria-hidden="true"></div>
              <div class="hero__portrait-frame" role="group" aria-label="Hulwah creator ID card">
              <span class="hero-id-clip" aria-hidden="true"></span>
              <img src="/assets/hero.jpeg" alt="Profile Photo" width="714" height="943" fetchpriority="high" decoding="async" draggable="false" />
              <div class="hero-id-details">
                <strong>HULWAH</strong>
                <span>CREATIVE DEVELOPER <i>&amp;</i> DIGITAL EXPLORER</span>
                <small>ID / PLAYER 001 <b>PORTFOLIO · 2026</b></small>
              </div>
              <span class="photo-tag mono">PLAYER 01 / PORTRAIT</span>
                <div class="pixel-companion" aria-hidden="true">
                  <svg viewBox="0 0 120 120" shape-rendering="crispEdges">
                    <path fill="#2E2425" d="M24 32h12V20h48v12h12v48H84v12H36V80H24z"/>
                    <path fill="#A5DED2" d="M36 32h48v48H36z"/><path fill="#2E2425" d="M44 48h12v12H44zm28 0h12v12H72zM48 68h28v8H48z"/>
                  </svg>
                </div>
            </div>
            <span class="pixel-spark pixel-spark--a"></span><span class="pixel-spark pixel-spark--b"></span>
          </div>
        </div>
      </div>
      <div class="pixel-ground" aria-hidden="true"></div>
    </section>

    ${renderSkillsSection(skills, icon)}

    <section class="about section-pad" id="about">
      <div class="section-intro reveal">
        <span class="section-number">02 / 05</span>
        <div><p class="eyebrow">The person behind the pixels</p><h2>A LITTLE<br><i>ABOUT ME.</i></h2></div>
      </div>
      <div class="about__grid">
        <div class="about__visual reveal">
          <div class="about__photo-frame">
            <img src="/assets/mainprofile.png" alt="Profile Photo" width="960" height="1280" loading="lazy" decoding="async" />
          </div>
          <span class="about__sticker">CURIOSITY<br>IS THE QUEST</span>
        </div>
        <div class="about__copy reveal">
          <p class="about__lead">I'm someone who enjoys exploring the intersection of <mark>technology</mark>, design, and storytelling.</p>
          <div class="about__body">
            <p>From building digital products to writing stories, I love turning curiosity into something tangible.</p>
            <p>Add Gisella's background, interests, current learning journey, and professional aspirations here. This space is intentionally ready for her real story.</p>
          </div>
          <div class="exploring">
            <span class="eyebrow">Currently exploring</span>
            <ul>${['Software Development', 'UI/UX Design', 'Creative Technology', 'Digital Writing'].map((item, i) => `<li><span>0${i + 1}</span>${item}${icon('plus')}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </section>

    <section class="education section-pad" id="education">
      <div class="section-intro reveal">
        <span class="section-number">EDU / LOG</span>
        <div><p class="eyebrow">Learning checkpoints</p><h2>EDUCATION<br><i>JOURNEY.</i></h2><p>A growing archive of places, subjects, and ideas that shaped how I think.</p></div>
      </div>
      <div class="education-timeline">
        ${education.map(educationCard).join('')}
      </div>
    </section>

    <section class="projects" id="projects">
      <div class="projects-intro">
        <span class="projects-intro__index mono">WORK / ARCHIVE 01</span>
        <div class="projects-intro__center">
          <span class="projects-intro__eyebrow eyebrow">Ideas made visible</span>
          <h2 class="projects-intro__title">MY PROJECTS</h2>
          <p class="projects-intro__subtitle">A collection of things I've built, explored, and created.</p>
        </div>
        <span class="projects-intro__scroll mono"><span>SCROLL TO EXPLORE</span><span class="projects-intro__arrow" aria-hidden="true">↓</span></span>
        ${renderProjectsPixelParticles()}
        <canvas class="projects-intro__canvas" aria-hidden="true"></canvas>
      </div>
      ${renderProjectsShowcase(icon)}
    </section>

    <section class="photo-divider section-pad" aria-label="Personal photograph">
      <div class="container">
        <figure class="photo-divider__frame reveal">
          <img src="/assets/landscape.png" alt="Placeholder for Gisella's wide personal photograph" width="1280" height="498" loading="lazy" decoding="async" />
          <figcaption><span class="mono"></span><strong>Exploring • learning • becoming.</strong></figcaption>
          <i class="corner corner--tl"></i><i class="corner corner--tr"></i><i class="corner corner--bl"></i><i class="corner corner--br"></i>
        </figure>
      </div>
    </section>

    <section class="certificates section-pad" id="certificates">
      <div class="section-intro reveal">
        <span class="section-number">05 / 05</span>
        <div><p class="eyebrow">A practice of learning</p><h2>THINGS I'VE<br><i>LEARNED.</i></h2><p>Every new skill starts with curiosity.</p></div>
      </div>
      <div class="certificate-marquees reveal">
        ${certificateMarquee(certificates.filter((_, i) => i % 2 === 0))}
        ${certificateMarquee(certificates.filter((_, i) => i % 2 === 1), true)}
      </div>
    </section>

    <section class="writing section-pad" id="writing">
      <div class="writing__masthead reveal">
        <div><span class="section-number">04 / 05</span><span class="eyebrow">Dispatches from my mind</span></div>
        <h2>THOUGHTS,<br><i>IN WORDS.</i></h2>
        <p>Some ideas are better<br>expressed through stories.</p>
      </div>
      <article class="featured-article reveal reveal--editorial">
        <a href="${articles[0].url}" class="featured-article__image"><img src="${articles[0].image}" alt="" width="757" height="537" loading="lazy" decoding="async"><span>FEATURED / 001</span></a>
        <div class="featured-article__copy">
          <div class="article-meta"><span>${articles[0].category}</span><span>${articles[0].date} · ${articles[0].readTime}</span></div>
          <h3>${articles[0].title}</h3><p>${articles[0].excerpt}</p>
          <a href="${articles[0].url}" ${articles[0].url === '#' ? 'data-placeholder' : 'target="_blank" rel="noopener"'}>Read article ${icon('arrow')}</a>
        </div>
      </article>
      <div class="article-list">
        ${articles.slice(1).map((article, i) => `<article class="article-row reveal reveal--editorial"><span class="article-row__num">0${i + 2}</span><div><span class="eyebrow">${article.category}</span><h3>${article.title}</h3><p>${article.excerpt}</p></div><div class="article-row__end"><span class="mono">${article.date}<br>${article.readTime}</span><a href="${article.url}" ${article.url === '#' ? 'data-placeholder' : 'target="_blank" rel="noopener"'} aria-label="Read ${article.title}">${icon('arrow')}</a></div></article>`).join('')}
      </div>
      <a class="text-link reveal" href="https://substack.com/@tetechicel" data-placeholder>Read more on Substack ${icon('external')}</a>
    </section>

    <section class="contact" id="contact">
      <div class="container">
        <div class="contact__top reveal"><span class="eyebrow">Final chapter · Say hello</span><span class="mono">LET'S TALK — 2026</span></div>
        <div class="contact__grid">
          <div class="contact__photo reveal">
            <img src="/assets/profile.jpg" alt="Profile Photo" width="1080" height="1080" loading="lazy" decoding="async" />
            <span class="photo-tag mono">HULWAH</span>
            <div class="contact__pixel" aria-hidden="true"><span></span><span></span><span></span></div>
          </div>
          <div class="contact__copy">
            <span class="eyebrow reveal">Have an idea?</span>
            <h2 class="reveal">LET'S MAKE<br><i>SOMETHING.</i></h2>
            <p class="reveal">Let's turn it into something real. Let's work together.</p>
            <a class="contact__cta reveal" href="#" data-copy-email="hulwahworks@gmail.com">Get in touch ${icon('external')}</a>
          </div>
        </div>
        <div class="socials reveal">
          ${socials.map((social) => `<a href="${social.url}" ${social.copy ? `data-copy-email="${social.copy}"` : social.url === '#' ? 'data-placeholder' : 'target="_blank" rel="noopener"'}><span>${social.name}</span><strong>${social.label}</strong>${icon('external')}</a>`).join('')}
        </div>
        <footer><p>Designed & built with curiosity by Hulwah.</p><p>© 2026 Hulwah. All rights reserved.</p><a href="#home">Back to top ↑</a></footer>
      </div>
    </section>
  </main>

  <button class="back-top" aria-label="Back to top">${icon('arrow')}</button>
  <dialog class="modal" id="modal"><button class="modal__close" aria-label="Close modal">${icon('close')}</button><div class="modal__content"></div></dialog>
`

const app = document.querySelector('#app')
let navigateHomeAnchor = null
const copyToast = document.createElement('div')
copyToast.className = 'copy-toast'
copyToast.setAttribute('role', 'status')
copyToast.setAttribute('aria-live', 'polite')
document.body.appendChild(copyToast)

const revealFallback = () => {
  document.querySelectorAll('.reveal').forEach((element) => {
    element.style.opacity = '1'
    element.style.visibility = 'visible'
    element.style.transform = 'none'
  })
  document.querySelector('.projects')?.classList.remove('projects--animated')
  const showcase = document.querySelector('.projects-showcase')
  if (showcase) {
    showcase.style.opacity = '1'
    showcase.style.visibility = 'visible'
  }
}

const mountHomePage = ({ navigate, scrollRestore = null }) => {
  document.title = DEFAULT_TITLE
  document.body.classList.remove('is-directory-view', 'modal-open', 'menu-open')
  app.innerHTML = renderHomeHtml()

  const cleanups = []
  cleanups.push(initCodeSymbolField(document.querySelector('.hero')))
  cleanups.push(initHeroIdCard(document.querySelector('.hero')))
  cleanups.push(initCodeSymbolField(document.querySelector('.projects'), {
    heading: document.querySelector('.projects-intro__title'),
  }))

  const menuButton = document.querySelector('.menu-toggle')
  const mobileNav = document.querySelector('.mobile-nav')
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false')
    mobileNav.classList.remove('open')
    document.body.classList.remove('menu-open')
  }
  const onMenuToggle = () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true'
    menuButton.setAttribute('aria-expanded', String(!open))
    mobileNav.classList.toggle('open', !open)
    document.body.classList.toggle('menu-open', !open)
  }
  const onDocumentClick = (event) => {
    if (!event.target.closest('.site-header')) closeMenu()
  }
  const onDocumentKeydown = (event) => {
    if (event.key === 'Escape') {
      closeMenu()
      menuButton.focus()
    }
  }

  menuButton.addEventListener('click', onMenuToggle)
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu))
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onDocumentKeydown)
  cleanups.push(() => {
    menuButton.removeEventListener('click', onMenuToggle)
    mobileNav.querySelectorAll('a').forEach((link) => link.removeEventListener('click', closeMenu))
    document.removeEventListener('click', onDocumentClick)
    document.removeEventListener('keydown', onDocumentKeydown)
    closeMenu()
  })

  if (scrollRestore !== null) {
    window.scrollTo({ top: scrollRestore, behavior: 'auto' })
  }

  try {
    const animationMedia = gsap.matchMedia()
    document.body.classList.toggle('page-hidden', document.hidden)
    animationMedia.add(
      {
        reducedMotion: '(prefers-reduced-motion: reduce)',
        standardMotion: '(prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 760px)',
        tablet: '(min-width: 761px) and (max-width: 1024px)',
        desktop: '(min-width: 1025px)',
      },
      ({ conditions }) => {
        if (conditions.reducedMotion) {
          gsap.set('.reveal', { clearProps: 'all' })
          const cleanupArchive = initProjectsArchive({ reducedMotion: true, onNavigate: navigate })
          return () => cleanupArchive()
        }

        let cleanupMarquees = () => {}
let cleanupProjects = () => {}
        const context = gsap.context(() => {
          const projectsSection = document.querySelector('.projects')
          const projectContent = gsap.utils.toArray('.projects-showcase .section-intro, .projects-showcase .folder-card')
          const revealItems = gsap.utils.toArray('.reveal').filter((element) => !element.closest('.projects-showcase'))
          const mobile = conditions.mobile

          const revealStart = (element, index) => {
            if (element.classList.contains('reveal--pixel')) {
              return { autoAlpha: 0, y: mobile ? 10 : 14, scale: 0.94, rotation: index % 2 ? 1.25 : -1.25 }
            }
            if (element.classList.contains('reveal--certificate')) {
              return { autoAlpha: 0, x: index % 2 ? 12 : -12, y: mobile ? 10 : 14, scale: 0.98 }
            }
            if (element.classList.contains('reveal--editorial')) {
              return { autoAlpha: 0, x: index % 2 ? 10 : -10, y: mobile ? 14 : 20, scale: 0.99 }
            }
            return { autoAlpha: 0, y: mobile ? 16 : 24 }
          }
          revealItems.forEach((element, index) => gsap.set(element, revealStart(element, index)))
          ScrollTrigger.batch(revealItems, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
              const pending = batch.filter((element) => element.dataset.revealed !== 'true')
              if (!pending.length) return
              pending.forEach((element) => { element.dataset.revealed = 'true' })
              context.add(() => gsap.to(pending, {
                  autoAlpha: 1,
                  x: 0,
                  y: 0,
                  scale: 1,
                  rotation: 0,
                  duration: mobile ? 0.48 : 0.58,
                  stagger: mobile ? 0.08 : 0.1,
                  ease: 'power3.out',
                  overwrite: 'auto',
                  onComplete: () => {
                    pending.forEach((element) => element.classList.add('is-visible'))
                    gsap.set(pending, { clearProps: 'transform,opacity,visibility' })
                  },
                }))
            },
          })

          projectsSection.classList.add('projects--animated')

          const projectIntro = document.querySelector('.projects-intro')
          const projectCanvas = document.querySelector('.projects-intro__canvas')
          const projectTitle = document.querySelector('.projects-intro__title')
          const projectIndex = document.querySelector('.projects-intro__index')
          const projectEyebrow = document.querySelector('.projects-intro__eyebrow')
          const projectSubtitle = document.querySelector('.projects-intro__subtitle')
          const projectScrollCue = document.querySelector('.projects-intro__scroll')
          const projectParticles = gsap.utils.toArray('.projects-intro__particle')
          const projectShowcase = document.querySelector('.projects-showcase')
          const projectEndGround = getComputedStyle(projectShowcase).backgroundColor

          const disintegration = createProjectsDisintegration({
            introElement: projectIntro,
            titleElement: projectTitle,
            canvasElement: projectCanvas,
          })
          const cleanupArchive = initProjectsArchive({ reducedMotion: false, onNavigate: navigate })

          const onScrollTriggerRefresh = () => disintegration.refresh()
          ScrollTrigger.addEventListener('refresh', onScrollTriggerRefresh)

          const disintegrateState = { progress: 0 }
          const projectTransition = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: projectIntro,
              start: 'top top',
              end: () => `+=${Math.round(projectIntro.offsetHeight * (mobile ? 1.25 : conditions.tablet ? 1.45 : 1.65))}`,
              pin: projectIntro,
              pinSpacing: true,
              scrub: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onLeave: () => disintegration.setProgress(1),
              onEnterBack: () => disintegration.resume(),
              onLeaveBack: () => disintegration.setProgress(0),
            },
          })
          projectTransition
            .to(
              projectParticles,
              {
                x: (index, particle) => Number(particle.dataset.dx) * window.innerWidth,
                y: (index, particle) => Number(particle.dataset.dy) * window.innerHeight,
                rotation: (index, particle) => Number(particle.dataset.rotation),
                scale: (index, particle) => Number(particle.dataset.scale),
                opacity: 0,
                duration: 0.54,
                stagger: (index, particle) => Number(particle.dataset.delay),
                ease: 'none',
              },
              0.19,
            )
            .to(projectScrollCue, { autoAlpha: 0, y: 10, duration: 0.14, ease: 'power1.out' }, 0)
            .to(
              [projectEyebrow, projectSubtitle, projectIndex],
              {
                autoAlpha: 0,
                y: -14,
                duration: 0.2,
                stagger: 0.03,
                ease: 'power1.out',
              },
              0.02,
            )
            .to(
              disintegrateState,
              {
                progress: 1,
                duration: 0.64,
                ease: 'none',
                onUpdate: () => disintegration.setProgress(disintegrateState.progress),
              },
              0.02,
            )
            .to(projectsSection, { backgroundColor: projectEndGround, duration: 0.6, ease: 'power1.inOut' }, 0.06)
            .to(projectIntro, { autoAlpha: 0, duration: 0.04 }, 0.66)
            .fromTo(projectShowcase, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.11 }, 0.65)
            .fromTo(
              projectContent,
              { autoAlpha: 0, y: mobile ? 18 : 28, scale: 0.975 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.16,
                stagger: { amount: 0.16 },
                ease: 'power2.out',
                overwrite: 'auto',
              },
              0.68,
            )

          const marquees = [...document.querySelectorAll('.marquee, .certificate-marquee')]
          const controllers = marquees.map((marquee) => {
            const track = marquee.querySelector('.marquee__track, .certificate-marquee__track')
            const reverse =
              marquee.classList.contains('marquee--reverse') ||
              marquee.classList.contains('certificate-marquee--reverse')
            const pixelsPerSecond = marquee.classList.contains('certificate-marquee')
              ? reverse
                ? 38
                : 44
              : reverse
                ? 34
                : 38
            const duration = () => Math.max(1, track.scrollWidth / 2 / pixelsPerSecond)
            const controller = { marquee, track, visible: false, hovered: false, tween: null }
            controller.tween = gsap.fromTo(
              track,
              { xPercent: reverse ? -50 : 0 },
              {
                xPercent: reverse ? 0 : -50,
                duration: duration(),
                repeat: -1,
                ease: 'none',
              },
            )
            controller.tween.pause()

            const syncPlayback = () => {
              const playing = !document.hidden && controller.visible && !controller.hovered
              controller.tween.paused(!playing)
              track.style.willChange = playing ? 'transform' : ''
            }
            const onPointerEnter = () => {
              controller.hovered = true
              syncPlayback()
            }
            const onPointerLeave = () => {
              controller.hovered = false
              syncPlayback()
            }
            marquee.addEventListener('pointerenter', onPointerEnter)
            marquee.addEventListener('pointerleave', onPointerLeave)
            marquee.addEventListener('focusin', onPointerEnter)
            marquee.addEventListener('focusout', onPointerLeave)

            const resizeObserver = new ResizeObserver(() => controller.tween.duration(duration()))
            resizeObserver.observe(track)
            controller.cleanup = () => {
              resizeObserver.disconnect()
              marquee.removeEventListener('pointerenter', onPointerEnter)
              marquee.removeEventListener('pointerleave', onPointerLeave)
              marquee.removeEventListener('focusin', onPointerEnter)
              marquee.removeEventListener('focusout', onPointerLeave)
              track.style.willChange = ''
            }
            controller.syncPlayback = syncPlayback
            return controller
          })

          const marqueeObserver = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                const controller = controllers.find(({ marquee }) => marquee === entry.target)
                if (!controller) return
                controller.visible = entry.isIntersecting
                controller.syncPlayback()
              })
            },
            { rootMargin: '100px 0px' },
          )
          marquees.forEach((marquee) => marqueeObserver.observe(marquee))

          const onVisibilityChange = () => {
            document.body.classList.toggle('page-hidden', document.hidden)
            controllers.forEach(({ syncPlayback }) => syncPlayback())
            if (document.hidden) {
              disintegration.pause()
            } else {
              disintegration.resume()
            }
          }
          document.addEventListener('visibilitychange', onVisibilityChange)

          cleanupMarquees = () => {
            marqueeObserver.disconnect()
            document.removeEventListener('visibilitychange', onVisibilityChange)
            controllers.forEach(({ cleanup }) => cleanup())
          }
          cleanupProjects = () => {
            ScrollTrigger.removeEventListener('refresh', onScrollTriggerRefresh)
            cleanupArchive()
            disintegration.destroy()
            projectsSection.classList.remove('projects--animated')
          }
        })

        return () => {
          context.revert()
          cleanupMarquees()
          cleanupProjects()
        }
      },
    )

    cleanups.push(() => animationMedia.revert())
    if (scrollRestore !== null) {
      ScrollTrigger.refresh()
    }
  } catch (error) {
    console.error('Animation initialization failed; falling back to static visibility:', error)
    revealFallback()
    const cleanupArchive = initProjectsArchive({ reducedMotion: true, onNavigate: navigate })
    cleanups.push(cleanupArchive)
  }

  const navLinks = [...document.querySelectorAll('.site-header nav a')]
  const desktopNav = document.querySelector('.desktop-nav')
  const desktopMarker = desktopNav?.querySelector('.desktop-nav__marker')
  const navTargetIds = new Set(navLinks.map((link) => link.hash.slice(1)))
  const sectionLinks = [...document.querySelectorAll('a[href^="#"]')].filter((link) => {
    const sectionId = link.hash.slice(1)
    return navTargetIds.has(sectionId) || sectionId === 'home'
  })
  const navSections = [...document.querySelectorAll('main section[id]')].filter((section) => navTargetIds.has(section.id))
  let navFrame = 0
  let navigationMounted = true
  let lockedSectionId = null
  let scrollFrame = 0
  let navbarProgressOverride = null
  let previousScrollBehavior = null

  const restoreScrollBehavior = () => {
    if (previousScrollBehavior === null) return
    document.documentElement.style.scrollBehavior = previousScrollBehavior
    previousScrollBehavior = null
  }

  const setActiveNavigation = (sectionId) => {
    navLinks.forEach((link) => {
      const active = sectionId != null && link.hash === `#${sectionId}`
      link.classList.toggle('active', active)
      if (active) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    const activeDesktopLink = desktopNav?.querySelector('a.active')
    if (activeDesktopLink && desktopMarker) {
      desktopMarker.style.left = `${activeDesktopLink.offsetLeft + activeDesktopLink.offsetWidth / 2}px`
      desktopMarker.classList.add('is-visible')
    } else {
      desktopMarker?.classList.remove('is-visible')
    }
  }

  const syncNavigation = () => {
    if (navFrame) return
    navFrame = window.requestAnimationFrame(() => {
      navFrame = 0
      const header = document.querySelector('.site-header')
      header.classList.toggle('is-scrolled', window.scrollY > 12)
      updateNavbarLiquid(header, window.scrollY, navbarProgressOverride)

      if (lockedSectionId) {
        setActiveNavigation(lockedSectionId)
        return
      }
      const activationLine = Math.min(window.innerHeight * 0.36, (document.querySelector('.site-header__content')?.offsetHeight || 72) + 28)
      let activeSection = null
      navSections.forEach((section) => {
        if (section.getBoundingClientRect().top <= activationLine) activeSection = section
      })
      setActiveNavigation(activeSection?.id ?? null)
    })
  }

  const navigateToSection = (sectionId, { updateHistory = true } = {}) => {
    const target = sectionId === 'projects'
      ? document.querySelector('.projects-intro')
      : document.getElementById(sectionId)
    if (!target || (sectionId !== 'home' && !navTargetIds.has(sectionId))) return false

    if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
    restoreScrollBehavior()
    lockedSectionId = sectionId
    setActiveNavigation(sectionId)

    if (updateHistory && window.location.hash !== `#${sectionId}`) {
      const nextUrl = `${window.location.pathname}${window.location.search}#${sectionId}`
      window.history.pushState({ ...(window.history.state || {}), route: activePath, scrollY: window.scrollY }, '', nextUrl)
    }

    // The Projects intro is pinned by ScrollTrigger and changes the effective
    // document geometry. Refresh its pin measurements before resolving a target.
    ScrollTrigger.refresh()
    const headerHeight = document.querySelector('.site-header__content')?.getBoundingClientRect().height || 72
    const projectPin = sectionId === 'projects'
      ? ScrollTrigger.getAll().find((trigger) => trigger.trigger === target)
      : null
    const targetTop = projectPin
      ? projectPin.start - headerHeight - 16
      : target.getBoundingClientRect().top + window.scrollY - headerHeight - 16
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const destination = Math.max(0, Math.min(targetTop, maxScroll))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startY = window.scrollY
    const distance = destination - startY
    if (reducedMotion || Math.abs(distance) < 1) {
      navbarProgressOverride = null
      const oldBehavior = document.documentElement.style.scrollBehavior
      document.documentElement.style.scrollBehavior = 'auto'
      window.scrollTo({ top: destination, behavior: 'auto' })
      document.documentElement.style.scrollBehavior = oldBehavior
      lockedSectionId = null
      syncNavigation()
    } else {
      previousScrollBehavior = document.documentElement.style.scrollBehavior
      document.documentElement.style.scrollBehavior = 'auto'
      const startTime = performance.now()
      const duration = Math.min(560, Math.max(360, Math.sqrt(Math.abs(distance)) * 7))
      const startProgress = Math.min(1, Math.max(0, startY / 120))
      const endProgress = destination > 12 ? 1 : 0
      const animateNavigation = (now) => {
        if (!navigationMounted) { scrollFrame = 0; return }
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = progress * progress * (3 - 2 * progress)
        const currentY = startY + distance * eased
        navbarProgressOverride = startProgress + (endProgress - startProgress) * eased
        window.scrollTo({ top: currentY, behavior: 'auto' })
        updateNavbarLiquid(document.querySelector('.site-header'), currentY, navbarProgressOverride)
        if (progress >= 1) {
          window.scrollTo({ top: destination, behavior: 'auto' })
          restoreScrollBehavior()
          navbarProgressOverride = null
          scrollFrame = 0
          lockedSectionId = null
          syncNavigation()
          return
        }
        scrollFrame = window.requestAnimationFrame(animateNavigation)
      }
      scrollFrame = window.requestAnimationFrame(animateNavigation)
    }

    if (sectionId !== 'projects') {
      const pendingReveals = [...target.querySelectorAll('.reveal')]
        .filter((element) => !element.closest('.projects-showcase') && element.dataset.revealed !== 'true' && Number(getComputedStyle(element).opacity) < 0.98)
      if (pendingReveals.length) {
        pendingReveals.forEach((element) => { element.dataset.revealed = 'true' })
        if (reducedMotion) {
          pendingReveals.forEach((element) => element.classList.add('is-visible'))
          gsap.set(pendingReveals, { clearProps: 'all' })
        } else {
          gsap.to(pendingReveals, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.28,
            stagger: 0.025,
            ease: 'power2.out',
            overwrite: 'auto',
            onComplete: () => {
              pendingReveals.forEach((element) => element.classList.add('is-visible'))
              gsap.set(pendingReveals, { clearProps: 'transform,opacity,visibility' })
            },
          })
        }
      }
    }

    return true
  }

  const sectionNavigator = (sectionId, options) => navigateToSection(sectionId || 'home', options)
  navigateHomeAnchor = sectionNavigator
  const onNavigationClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.currentTarget
    if (link.origin !== window.location.origin || link.pathname !== window.location.pathname) return
    const sectionId = link.hash.slice(1)
    if (!navTargetIds.has(sectionId) && sectionId !== 'home') return
    event.preventDefault()
    navigateToSection(sectionId)
  }
  const interruptNavigation = () => {
    if (!scrollFrame) return
    window.cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
    restoreScrollBehavior()
    navbarProgressOverride = null
    lockedSectionId = null
    syncNavigation()
  }
  const onNavigationKey = (event) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) interruptNavigation()
  }
  sectionLinks.forEach((link) => link.addEventListener('click', onNavigationClick))

  window.addEventListener('scroll', syncNavigation, { passive: true })
  window.addEventListener('resize', syncNavigation)
  window.addEventListener('wheel', interruptNavigation, { passive: true })
  window.addEventListener('touchstart', interruptNavigation, { passive: true })
  window.addEventListener('keydown', onNavigationKey)
  document.fonts?.ready.then(() => {
    if (navigationMounted) syncNavigation()
  })
  syncNavigation()
  cleanups.push(() => {
    navigationMounted = false
    window.removeEventListener('scroll', syncNavigation)
    window.removeEventListener('resize', syncNavigation)
    window.removeEventListener('wheel', interruptNavigation)
    window.removeEventListener('touchstart', interruptNavigation)
    window.removeEventListener('keydown', onNavigationKey)
    sectionLinks.forEach((link) => link.removeEventListener('click', onNavigationClick))
    if (navFrame) window.cancelAnimationFrame(navFrame)
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
    restoreScrollBehavior()
    if (navigateHomeAnchor === sectionNavigator) navigateHomeAnchor = null
  })

  const modal = document.querySelector('#modal')
  const modalContent = modal.querySelector('.modal__content')
  const openModal = (content) => {
    modalContent.innerHTML = content
    modal.showModal()
    document.body.classList.add('modal-open')
  }
  const closeModal = () => {
    if (modal.open) modal.close()
    document.body.classList.remove('modal-open')
  }
  modal.querySelector('.modal__close').addEventListener('click', closeModal)
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal()
  })
  modal.addEventListener('close', () => document.body.classList.remove('modal-open'))
  cleanups.push(() => closeModal())

  document.querySelectorAll('[data-certificate]').forEach((button) =>
    button.addEventListener('click', () => {
      const certificate = certificates[Number(button.dataset.certificate)]
      const certificateImage = certificate.url
        ? `<img class="modal-certificate__image" src="${certificate.url}" alt="${certificate.name} certificate" width="${certificate.width}" height="${certificate.height}" decoding="async">`
        : `<div class="modal-art art-crop ${certificate.crop}"></div>`
      openModal(
        `<div class="modal-certificate">${certificateImage}<div><span class="eyebrow">Learning archive</span><h2>${certificate.name}</h2><p>${certificate.issuer}<br>${certificate.date}</p><span class="mono">${certificate.credential}</span></div></div>`,
      )
    }),
  )

  const copyEmail = async (email, link) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = email
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        textarea.remove()
      }

      copyToast.textContent = 'Email copied'
    } catch {
      copyToast.textContent = email
    }

    copyToast.classList.add('is-visible')
    window.clearTimeout(copyToast.hideTimer)
    copyToast.hideTimer = window.setTimeout(() => copyToast.classList.remove('is-visible'), 1800)

    if (link.classList.contains('contact__cta')) {
      link.dataset.originalText ??= link.innerHTML
      link.innerHTML = `Email copied ${icon('external')}`
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault()
      copyEmail(link.dataset.copyEmail, link)
    })
  })

  document.querySelectorAll('[data-placeholder]').forEach((link) =>
    link.addEventListener('click', (event) => event.preventDefault()),
  )

  const backTop = document.querySelector('.back-top')
  const backTopObserver = new IntersectionObserver(
    ([entry]) => {
      backTop.classList.toggle('visible', !entry.isIntersecting && entry.boundingClientRect.bottom < 0)
    },
    { threshold: 0 },
  )
  backTopObserver.observe(document.querySelector('.hero'))
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }))
  cleanups.push(() => backTopObserver.disconnect())

  return () => cleanups.forEach((cleanup) => cleanup())
}

const mountDirectoryPage = ({ category, navigate }) => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.title = `${category.label} — Hulwah Portfolio`
  document.body.classList.add('is-directory-view')
  document.body.classList.remove('modal-open', 'menu-open')
  app.innerHTML = renderDirectoryView(category)

  const cleanupDir = initDirectoryView({
    category,
    onNavigate: navigate,
    reducedMotion,
  })

  return () => {
    cleanupDir()
    document.body.classList.remove('is-directory-view')
  }
}

const normalizePath = (pathname) => pathname.replace(/\/+$/, '') || '/'
const findCategoryByPath = (pathname) =>
  projectCategories.find((category) => category.route === normalizePath(pathname)) || null

let activePath = normalizePath(window.location.pathname)
let cleanupActiveView = () => {}
let transitionTween = null

const renderRoute = (targetPath, { scrollRestore = null } = {}) => {
  cleanupActiveView()
  const normalized = normalizePath(targetPath)
  const category = findCategoryByPath(normalized)
  activePath = category ? category.route : '/'

  if (category) {
    cleanupActiveView = mountDirectoryPage({ category, navigate })
  } else {
    cleanupActiveView = mountHomePage({ navigate, scrollRestore })
  }
}

const navigate = (targetPath, { replace = false, fromPopState = false, scrollRestore = null } = {}) => {
  const normalized = normalizePath(targetPath)
  const category = findCategoryByPath(normalized)
  const resolvedPath = category ? category.route : '/'

  if (!fromPopState && resolvedPath === activePath) {
    return
  }

  if (!fromPopState) {
    if (replace) {
      window.history.replaceState({ route: resolvedPath }, '', resolvedPath)
    } else {
      window.history.replaceState({ ...(window.history.state || {}), route: activePath, scrollY: window.scrollY }, '')
      window.history.pushState({ route: resolvedPath }, '', resolvedPath)
    }
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion) {
    renderRoute(resolvedPath, { scrollRestore })
    if (scrollRestore === null) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    return
  }

  try {
    transitionTween?.kill()
    transitionTween = gsap.to(app, {
      opacity: 0,
      y: 8,
      duration: 0.15,
      ease: 'power2.in',
      onComplete: () => {
        renderRoute(resolvedPath, { scrollRestore })
        if (scrollRestore === null) {
          window.scrollTo({ top: 0, behavior: 'auto' })
        }
        transitionTween = gsap.fromTo(
          app,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.26,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
        )
      },
    })
  } catch {
    app.style.opacity = '1'
    app.style.transform = 'none'
    renderRoute(resolvedPath, { scrollRestore })
    if (scrollRestore === null) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }
}

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

window.addEventListener('popstate', (event) => {
  const currentPath = normalizePath(window.location.pathname)
  if (currentPath === activePath && currentPath === '/') {
    const sectionId = window.location.hash.slice(1) || 'home'
    if (navigateHomeAnchor?.(sectionId, { updateHistory: false })) return
  }
  const target = event.state?.route || currentPath
  const scrollRestore = normalizePath(target) === '/' ? (event.state?.scrollY ?? 0) : null
  navigate(target, { fromPopState: true, scrollRestore })
})

const initialCategory = findCategoryByPath(window.location.pathname)
if (!initialCategory && normalizePath(window.location.pathname) !== '/') {
  window.history.replaceState({ route: '/' }, '', '/')
}
renderRoute(window.location.pathname)
if (normalizePath(window.location.pathname) === '/' && window.location.hash) {
  const initialSectionId = window.location.hash.slice(1)
  window.requestAnimationFrame(() => {
    navigateHomeAnchor?.(initialSectionId, { updateHistory: false })
  })
}
