import gsap from 'gsap'
import { projectCategories } from './data/projects.js'
import { formatProjectCount, getProjectsByCategory } from './projectsArchive.js'

const PIXEL_BACKDROP_SVG = `
  <div class="dir-backdrop" aria-hidden="true">
    <div class="dir-backdrop__dither"></div>
    <svg class="dir-backdrop__art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">
      <!-- Distant pixel stars & sparkles -->
      <g fill="#eacbd0" opacity="0.55">
        <rect x="28" y="20" width="2" height="2" />
        <rect x="74" y="34" width="2" height="2" />
        <rect x="136" y="16" width="2" height="2" />
        <rect x="206" y="28" width="2" height="2" />
        <rect x="268" y="18" width="2" height="2" />
        <rect x="294" y="42" width="2" height="2" />
      </g>
      <g fill="#a5ded2" opacity="0.5">
        <rect x="46" y="46" width="2" height="2" />
        <rect x="164" y="38" width="2" height="2" />
        <rect x="242" y="44" width="2" height="2" />
      </g>
      <!-- Pixel diamond sparkle left -->
      <g fill="#eacbd0" opacity="0.45">
        <rect x="52" y="26" width="2" height="2" />
        <rect x="50" y="28" width="2" height="2" />
        <rect x="54" y="28" width="2" height="2" />
        <rect x="52" y="30" width="2" height="2" />
      </g>
      <!-- Pixel diamond sparkle right -->
      <g fill="#a5ded2" opacity="0.45">
        <rect x="252" y="24" width="2" height="2" />
        <rect x="250" y="26" width="2" height="2" />
        <rect x="254" y="26" width="2" height="2" />
        <rect x="252" y="28" width="2" height="2" />
      </g>
      <!-- Pixel clouds -->
      <g fill="#4b3530" opacity="0.72">
        <rect x="18" y="54" width="22" height="4" />
        <rect x="24" y="50" width="12" height="4" />
        <rect x="220" y="48" width="26" height="4" />
        <rect x="226" y="44" width="14" height="4" />
      </g>
      <!-- Far pixel ridge -->
      <path fill="#382723" d="M0 132h24v-6h16v-6h20v6h18v6h28v-8h22v-6h24v6h20v8h28v-10h22v-6h24v6h18v10h24v-6h16v6h16v48H0z" />
      <!-- Mid pixel ridge -->
      <path fill="#2d1f1c" d="M0 144h30v-6h22v6h32v-8h26v-6h20v6h24v8h34v-6h24v-6h22v6h28v6h26v-6h32v36H0z" />
      <!-- Foreground pixel ground band -->
      <rect x="0" y="162" width="320" height="18" fill="#211715" />
      <path fill="#5a4038" d="M0 162h16v2H0zm24 0h12v2H24zm24 0h20v2H48zm30 0h14v2H78zm26 0h22v2h-22zm34 0h16v2h-16zm28 0h24v2h-24zm36 0h18v2h-18zm30 0h20v2h-20zm34 0h18v2h-18zm26 0h16v2h-16z" />
    </svg>
  </div>
`

const pixelArrowSvg = (direction = 'left') => {
  const path =
    direction === 'left'
      ? 'M14 5h-2v2h-2v2H8v2H6v2h2v2h2v2h2v2h2v-3h-2v-2h-2v-1h8v-2h-8V8h2V6h2z'
      : 'M10 5h2v2h2v2h2v2h2v2h-2v2h-2v2h-2v2h-2v-3h2v-2h2v-1H6v-2h8V8h-2V6h-2z'
  return `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`
}

const pixelExternalSvg = () =>
  `<svg viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M11 5h8v8h-2V8.4l-7.3 7.3-1.4-1.4L15.6 7H11V5zm-6 4h4v2H7v6h6v-2h2v4H5V9z"/></svg>`

export const renderDirectoryNavbar = (activeCategoryId) => {
  const navItems = [
    { label: 'HOME', route: '/', isActive: false },
    ...projectCategories.map((category) => ({
      label: category.label,
      route: category.route,
      isActive: category.id === activeCategoryId,
    })),
  ]

  return `
    <header class="dir-header">
      <nav class="dir-nav" aria-label="Project directory navigation">
        ${navItems
          .map(
            (item) => `
          <a
            href="${item.route}"
            class="dir-nav__btn ${item.isActive ? 'is-active' : ''}"
            data-dir-route="${item.route}"
            ${item.isActive ? 'aria-current="page"' : ''}
          >${item.label}</a>`,
          )
          .join('')}
      </nav>
    </header>
  `
}

const renderProjectCard = (project, index, categoryLabel) => {
  const hasLiveDemo = Boolean(project.projectUrl && project.projectUrl !== '#')
  const hasGithub = Boolean(project.githubUrl)

  return `
    <article
      class="dir-card ${index === 0 ? 'is-active' : ''}"
      data-card-index="${index}"
      aria-label="${project.title}"
    >
      <div class="dir-card__frame">
        <div class="dir-card__thumb">
          <img
            src="${project.image}"
            alt="${project.title} screenshot"
            width="1200"
            height="900"
            loading="${index === 0 ? 'eager' : 'lazy'}"
            decoding="async"
            style="object-position: ${project.imagePosition || 'center'}"
          />
          <span class="dir-card__slot">NO.${String(index + 1).padStart(2, '0')}</span>
          <span class="dir-card__cat-tag">${categoryLabel}</span>
        </div>

        <div class="dir-card__body">
          <div class="dir-card__title-row">
            <h2 class="dir-card__title">${project.title}</h2>
            ${project.year ? `<span class="dir-card__year">${project.year}</span>` : ''}
          </div>

          <div class="dir-card__details">
            <p class="dir-card__desc">${project.description}</p>
            <div class="dir-card__tags" aria-label="Technology stack">
              ${project.tags.map((tag) => `<span>${tag}</span>`).join('')}
            </div>
            <div class="dir-card__actions">
              ${
                hasLiveDemo
                  ? `<a class="dir-link dir-link--primary" href="${project.projectUrl}" target="_blank" rel="noopener noreferrer">LIVE DEMO ${pixelExternalSvg()}</a>`
                  : `<span class="dir-link dir-link--pending">DETAILS PENDING</span>`
              }
              ${
                hasGithub
                  ? `<a class="dir-link dir-link--secondary" href="${project.githubUrl}" target="_blank" rel="noopener noreferrer">GITHUB ${pixelExternalSvg()}</a>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    </article>
  `
}

export const renderDirectoryView = (category) => {
  const items = getProjectsByCategory(category.id)
  const countText = formatProjectCount(items.length).toUpperCase()
  const showCarouselControls = items.length > 1

  return `
    <div class="directory-page" data-directory-category="${category.id}">
      ${PIXEL_BACKDROP_SVG}
      ${renderDirectoryNavbar(category.id)}

      <main class="dir-main" id="main">
        <section class="dir-hud" aria-label="Directory summary">
          <div class="dir-hud__left">
            <span class="dir-hud__code">${category.code} · ${countText}</span>
            <h1 class="dir-hud__title">${category.label}</h1>
            <p class="dir-hud__subtitle">${category.subtitle}</p>
          </div>
          ${
            items.length > 0
              ? `<div class="dir-hud__counter" aria-live="polite">
                  <span class="dir-hud__counter-label">CARTRIDGE</span>
                  <strong data-carousel-counter>01 / ${String(items.length).padStart(2, '0')}</strong>
                </div>`
              : ''
          }
        </section>

        ${
          items.length === 0
            ? `
          <section class="dir-empty" aria-label="Empty project directory">
            <div class="dir-empty__panel">
              <div class="dir-empty__icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" shape-rendering="crispEdges">
                  <path fill="#2e2425" d="M8 6h26l6 6v30H8z"/>
                  <path fill="#f4ede4" d="M12 10h20l4 4v24H12z"/>
                  <path fill="#d08a99" d="M16 14h16v10H16z"/>
                  <path fill="#2e2425" d="M18 30h12v2H18zm0 4h8v2h-8z"/>
                </svg>
              </div>
              <span class="dir-hud__code">${category.code} · 0 PROJECTS</span>
              <h2>NO CARTRIDGES LOADED</h2>
              <p>Personal projects assigned to <strong>${category.label}</strong> in <code>src/data/projects.js</code> will appear in this archive automatically.</p>
            </div>
          </section>
        `
            : `
          <section class="dir-carousel ${items.length === 1 ? 'dir-carousel--single' : ''}" aria-label="${category.label} projects carousel">
            <div class="dir-carousel__stage">
              ${
                showCarouselControls
                  ? `<button type="button" class="dir-carousel__nav dir-carousel__nav--prev" data-carousel-prev aria-label="Previous project">${pixelArrowSvg('left')}</button>`
                  : ''
              }
              <div class="dir-carousel__track">
                ${items.map((project, index) => renderProjectCard(project, index, category.label)).join('')}
              </div>
              ${
                showCarouselControls
                  ? `<button type="button" class="dir-carousel__nav dir-carousel__nav--next" data-carousel-next aria-label="Next project">${pixelArrowSvg('right')}</button>`
                  : ''
              }
            </div>

            ${
              showCarouselControls
                ? `
              <div class="dir-carousel__footer">
                <div class="dir-dots" role="tablist" aria-label="Select project">
                  ${items
                    .map(
                      (project, index) => `
                    <button
                      type="button"
                      class="dir-dot ${index === 0 ? 'is-active' : ''}"
                      data-carousel-dot="${index}"
                      aria-label="Show ${project.title}"
                      aria-pressed="${index === 0 ? 'true' : 'false'}"
                    ></button>`,
                    )
                    .join('')}
                </div>
                <span class="dir-carousel__hint">USE ← → KEYS, CLICK SIDE CARD, OR SWIPE</span>
              </div>`
                : ''
            }
          </section>
        `
        }
      </main>
    </div>
  `
}

const getShortestCircularOffset = (index, activeIndex, total) => {
  let diff = index - activeIndex
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}

export const initDirectoryView = ({ category, onNavigate, reducedMotion }) => {
  const root = document.querySelector('.directory-page')
  if (!root) return () => {}

  const cleanups = []
  const navLinks = [...root.querySelectorAll('[data-dir-route]')]

  navLinks.forEach((link) => {
    const onClick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return
      }
      event.preventDefault()
      onNavigate(link.dataset.dirRoute)
    }
    link.addEventListener('click', onClick)
    cleanups.push(() => link.removeEventListener('click', onClick))
  })

  const stage = root.querySelector('.dir-carousel__stage')
  const cards = [...root.querySelectorAll('.dir-card')]
  if (!stage || cards.length === 0) {
    return () => cleanups.forEach((cleanup) => cleanup())
  }

  const total = cards.length
  const loopEnabled = total >= 3
  const prevBtn = root.querySelector('[data-carousel-prev]')
  const nextBtn = root.querySelector('[data-carousel-next]')
  const dots = [...root.querySelectorAll('[data-carousel-dot]')]
  const counterEl = root.querySelector('[data-carousel-counter]')

  let activeIndex = 0

  const getLayoutConfig = () => {
    const width = window.innerWidth
    if (width <= 720) {
      return { stepX: Math.min(240, width * 0.62), farX: width * 0.95, sideScale: 0.78, farScale: 0.65, rotY: 10, maxVisibleOffset: 0 }
    }
    if (width <= 1024) {
      return { stepX: Math.min(255, width * 0.28), farX: Math.min(410, width * 0.44), sideScale: 0.74, farScale: 0.6, rotY: 14, maxVisibleOffset: 1 }
    }
    return { stepX: Math.min(355, width * 0.25), farX: Math.min(580, width * 0.4), sideScale: 0.78, farScale: 0.62, rotY: 16, maxVisibleOffset: 2 }
  }

  const syncStageHeight = () => {
    const activeCard = cards[activeIndex]
    if (!activeCard) return
    const measured = activeCard.offsetHeight
    if (measured > 0) {
      const extraSpace = window.innerWidth <= 720 ? 96 : 36
      stage.style.minHeight = `${measured + extraSpace}px`
    }
  }

  const applyPositions = (immediate = false) => {
    const cfg = getLayoutConfig()

    cards.forEach((card, index) => {
      const offset = loopEnabled
        ? getShortestCircularOffset(index, activeIndex, total)
        : index - activeIndex
      const absOffset = Math.abs(offset)
      const isActive = offset === 0

      card.classList.toggle('is-active', isActive)
      card.setAttribute('aria-hidden', absOffset > cfg.maxVisibleOffset ? 'true' : 'false')
      card.tabIndex = isActive ? 0 : absOffset <= cfg.maxVisibleOffset ? 0 : -1

      let x = 0
      let scale = 1
      let rotationY = 0
      let opacity = 1
      let zIndex = 20

      if (!isActive) {
        if (absOffset === 1) {
          x = offset * cfg.stepX
          scale = cfg.sideScale
          rotationY = -offset * cfg.rotY
          opacity = cfg.maxVisibleOffset >= 1 ? 0.82 : 0
          zIndex = 12
        } else {
          const sign = offset > 0 ? 1 : -1
          x = sign * cfg.farX
          scale = cfg.farScale
          rotationY = -sign * (cfg.rotY + 8)
          opacity = absOffset <= cfg.maxVisibleOffset ? 0.46 : 0
          zIndex = 5
        }
      }

      const pointerEvents = isActive || absOffset <= cfg.maxVisibleOffset ? 'auto' : 'none'
      card.style.pointerEvents = pointerEvents
      card.style.zIndex = String(zIndex)

      if (immediate || reducedMotion) {
        try {
          gsap.killTweensOf(card)
          gsap.set(card, { xPercent: -50, yPercent: -50, x, scale, rotationY, transformPerspective: 1100, opacity })
        } catch {
          card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x}px, 0, 0) perspective(1100px) rotateY(${rotationY}deg) scale(${scale})`
          card.style.opacity = String(opacity)
        }
      } else {
        try {
          gsap.to(card, {
            xPercent: -50,
            yPercent: -50,
            x,
            scale,
            rotationY,
            transformPerspective: 1100,
            opacity,
            duration: 0.46,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        } catch {
          card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x}px, 0, 0) perspective(1100px) rotateY(${rotationY}deg) scale(${scale})`
          card.style.opacity = String(opacity)
        }
      }
    })

    if (counterEl) {
      counterEl.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
    }

    dots.forEach((dot, idx) => {
      const active = idx === activeIndex
      dot.classList.toggle('is-active', active)
      dot.setAttribute('aria-pressed', active ? 'true' : 'false')
    })

    if (prevBtn && nextBtn) {
      if (loopEnabled) {
        prevBtn.disabled = false
        nextBtn.disabled = false
      } else {
        prevBtn.disabled = activeIndex === 0
        nextBtn.disabled = activeIndex === total - 1
      }
    }

    requestAnimationFrame(syncStageHeight)
  }

  const goTo = (nextIndex) => {
    if (total <= 1) return
    let target = nextIndex
    if (loopEnabled) {
      target = ((nextIndex % total) + total) % total
    } else {
      target = Math.max(0, Math.min(total - 1, nextIndex))
    }
    if (target === activeIndex) return
    activeIndex = target
    applyPositions(false)
  }

  applyPositions(true)
  // Re-measure once active thumbnail/layout settles
  const settleTimer = window.setTimeout(syncStageHeight, 60)
  cleanups.push(() => window.clearTimeout(settleTimer))

  if (prevBtn) {
    const onPrev = () => goTo(activeIndex - 1)
    prevBtn.addEventListener('click', onPrev)
    cleanups.push(() => prevBtn.removeEventListener('click', onPrev))
  }

  if (nextBtn) {
    const onNext = () => goTo(activeIndex + 1)
    nextBtn.addEventListener('click', onNext)
    cleanups.push(() => nextBtn.removeEventListener('click', onNext))
  }

  dots.forEach((dot) => {
    const onDot = () => goTo(Number(dot.dataset.carouselDot))
    dot.addEventListener('click', onDot)
    cleanups.push(() => dot.removeEventListener('click', onDot))
  })

  cards.forEach((card, index) => {
    const onCardClick = (event) => {
      if (index === activeIndex) return
      event.preventDefault()
      goTo(index)
    }
    const onCardKeyDown = (event) => {
      if (index === activeIndex) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        goTo(index)
      }
    }
    card.addEventListener('click', onCardClick)
    card.addEventListener('keydown', onCardKeyDown)
    cleanups.push(() => {
      card.removeEventListener('click', onCardClick)
      card.removeEventListener('keydown', onCardKeyDown)
    })
  })

  const onKeyDown = (event) => {
    if (total <= 1) return
    const tag = document.activeElement?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(activeIndex - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(activeIndex + 1)
    }
  }
  document.addEventListener('keydown', onKeyDown)
  cleanups.push(() => document.removeEventListener('keydown', onKeyDown))

  let touchStartX = 0
  let touchStartY = 0
  let trackingTouch = false

  const onTouchStart = (event) => {
    if (total <= 1 || event.touches.length !== 1) return
    touchStartX = event.touches[0].clientX
    touchStartY = event.touches[0].clientY
    trackingTouch = true
  }

  const onTouchEnd = (event) => {
    if (!trackingTouch || total <= 1 || event.changedTouches.length === 0) return
    trackingTouch = false
    const dx = event.changedTouches[0].clientX - touchStartX
    const dy = event.changedTouches[0].clientY - touchStartY
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1)
    }
  }

  stage.addEventListener('touchstart', onTouchStart, { passive: true })
  stage.addEventListener('touchend', onTouchEnd, { passive: true })
  cleanups.push(() => {
    stage.removeEventListener('touchstart', onTouchStart)
    stage.removeEventListener('touchend', onTouchEnd)
  })

  let resizeRaf = null
  const onResize = () => {
    if (resizeRaf !== null) return
    resizeRaf = window.requestAnimationFrame(() => {
      resizeRaf = null
      applyPositions(true)
    })
  }
  window.addEventListener('resize', onResize)
  cleanups.push(() => {
    if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf)
    window.removeEventListener('resize', onResize)
  })

  return () => {
    cleanups.forEach((cleanup) => cleanup())
    cards.forEach((card) => {
      try {
        gsap.killTweensOf(card)
      } catch {
        // Ignore if GSAP unavailable
      }
    })
  }
}
