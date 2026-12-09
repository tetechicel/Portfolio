const PARTICLE_COLORS = [
  '#302426',
  '#302426',
  '#302426',
  '#302426',
  '#302426',
  '#4f363b',
  '#6c444d',
  '#8c5763',
  '#a96d7b',
  '#c48492',
  '#d08a99',
  '#dfb3bc',
]

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const mulberry32 = (seed) => {
  let state = seed >>> 0
  return () => {
    state |= 0
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const createShapeBank = (seed = 4219) => {
  const rand = mulberry32(seed)
  const shapes = []

  for (let i = 0; i < 16; i++) {
    const vertexCount = i % 3 === 0 ? 3 : i % 3 === 1 ? 4 : 5
    const stretchX = 0.65 + rand() * 0.9
    const stretchY = 0.45 + rand() * 0.8
    const baseRotation = rand() * Math.PI * 2
    const vertices = []

    for (let v = 0; v < vertexCount; v++) {
      const angle =
        baseRotation +
        (v / vertexCount) * Math.PI * 2 +
        (rand() - 0.5) * (Math.PI / vertexCount) * 0.7
      const radius = 0.48 + rand() * 0.56
      vertices.push([
        Math.cos(angle) * radius * stretchX,
        Math.sin(angle) * radius * stretchY,
      ])
    }

    shapes.push(vertices)
  }

  return shapes
}

const edgeShift = (ny) =>
  0.045 * Math.sin(ny * 9.5 + 0.7) +
  0.028 * Math.cos(ny * 20.5 - 1.1) +
  0.015 * Math.sin(ny * 36.0 + 0.4)

export const createProjectsDisintegration = ({
  introElement,
  titleElement,
  canvasElement,
}) => {
  const ctx = canvasElement.getContext('2d', { alpha: true })
  if (!ctx) {
    return {
      setProgress: () => {},
      refresh: () => {},
      pause: () => {},
      resume: () => {},
      destroy: () => {},
    }
  }

  const shapeBank = createShapeBank()
  const offscreenCanvas = document.createElement('canvas')
  const offscreenCtx = offscreenCanvas.getContext('2d', {
    alpha: true,
    willReadFrequently: true,
  })

  let destroyed = false
  let ready = false
  let currentProgress = 0
  let lastDrawnProgress = -1
  let rafId = null
  let particles = []
  let teethOffsets = []

  let metrics = {
    introW: 0,
    introH: 0,
    titleX: 0,
    titleY: 0,
    titleW: 0,
    titleH: 0,
    bleed: 16,
    boxW: 0,
    boxH: 0,
    dpr: 1,
    fontKey: '',
  }

  const cancelFrame = () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  const buildParticleField = (force = false) => {
    if (destroyed || !offscreenCtx) return

    const introRect = introElement.getBoundingClientRect()
    const titleRect = titleElement.getBoundingClientRect()
    if (introRect.width < 10 || titleRect.width < 10 || titleRect.height < 10) {
      return
    }

    const style = window.getComputedStyle(titleElement)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const fontPx = parseFloat(style.fontSize) || 64
    const fontKey = `${Math.round(introRect.width)}x${Math.round(introRect.height)}|${Math.round(titleRect.width)}x${Math.round(titleRect.height)}|${style.fontSize}|${style.letterSpacing}|${dpr}`

    if (!force && ready && fontKey === metrics.fontKey) {
      return
    }

    const bleed = Math.ceil(fontPx * 0.22)
    const titleW = titleRect.width
    const titleH = titleRect.height
    const boxW = Math.ceil(titleW) + bleed * 2
    const boxH = Math.ceil(titleH) + bleed * 2

    metrics = {
      introW: introRect.width,
      introH: introRect.height,
      titleX: titleRect.left - introRect.left,
      titleY: titleRect.top - introRect.top,
      titleW,
      titleH,
      bleed,
      boxW,
      boxH,
      dpr,
      fontKey,
    }

    canvasElement.width = Math.max(1, Math.round(introRect.width * dpr))
    canvasElement.height = Math.max(1, Math.round(introRect.height * dpr))

    offscreenCanvas.width = Math.max(1, Math.round(boxW * dpr))
    offscreenCanvas.height = Math.max(1, Math.round(boxH * dpr))

    offscreenCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    offscreenCtx.clearRect(0, 0, boxW, boxH)
    offscreenCtx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    offscreenCtx.fillStyle = style.color || '#302426'
    offscreenCtx.textAlign = 'center'
    offscreenCtx.textBaseline = 'alphabetic'

    if ('letterSpacing' in offscreenCtx && style.letterSpacing && style.letterSpacing !== 'normal') {
      offscreenCtx.letterSpacing = style.letterSpacing
    }

    const text = titleElement.textContent.trim()
    const textMetrics = offscreenCtx.measureText(text)
    const fontAscent = textMetrics.fontBoundingBoxAscent ?? fontPx * 0.78
    const fontDescent = textMetrics.fontBoundingBoxDescent ?? fontPx * 0.22
    const baselineY = bleed + titleH / 2 + (fontAscent - fontDescent) / 2

    offscreenCtx.fillText(text, boxW / 2, baselineY)

    const imgW = offscreenCanvas.width
    const imgH = offscreenCanvas.height
    const imageData = offscreenCtx.getImageData(0, 0, imgW, imgH).data

    const isMobile = introRect.width <= 760
    const baseStep = clamp(fontPx * (isMobile ? 0.068 : 0.044), 2.5, 6.2)
    const targetMaxParticles = isMobile ? 520 : 920

    const sampleParticles = (stepCss) => {
      const sampled = []
      const rand = mulberry32(90817 + Math.round(titleW))
      const stepPx = Math.max(2, stepCss * dpr)
      const scatterScale = clamp(introRect.width / 1280, 0.42, 1.12)

      for (let py = 0; py < imgH; py += stepPx) {
        for (let px = 0; px < imgW; px += stepPx) {
          const jx = clamp(Math.round(px + (rand() - 0.5) * stepPx * 0.7), 0, imgW - 1)
          const jy = clamp(Math.round(py + (rand() - 0.5) * stepPx * 0.7), 0, imgH - 1)
          const alpha = imageData[(jy * imgW + jx) * 4 + 3]

          if (alpha < 95) continue

          const localX = jx / dpr - bleed
          const localY = jy / dpr - bleed
          const nx = clamp(localX / titleW, 0, 1)
          const ny = clamp(localY / titleH, 0, 1)

          // Scatter primarily outward & rightward with varied upward/downward and subtle swirling angles
          const anglePick = rand()
          let angle
          if (anglePick < 0.72) {
            angle = (rand() - 0.5) * Math.PI * 0.85
          } else if (anglePick < 0.9) {
            angle = (rand() < 0.5 ? -1 : 1) * (Math.PI * 0.42 + rand() * Math.PI * 0.38)
          } else {
            angle = Math.PI + (rand() - 0.5) * Math.PI * 0.7
          }

          const farFactor = Math.pow(rand(), 1.65)
          const distance = (26 + farFactor * 360) * scatterScale
          const curl = (rand() - 0.5) * 56 * scatterScale
          const gravityY = (rand() - 0.45) * 58 * scatterScale
          const size = stepCss * (0.42 + rand() * 0.85)
          const color = PARTICLE_COLORS[Math.floor(rand() * PARTICLE_COLORS.length)]

          sampled.push({
            originX: metrics.titleX + localX,
            originY: metrics.titleY + localY,
            effX: nx + edgeShift(ny) + (rand() - 0.5) * 0.065,
            life: 0.28 + rand() * 0.24 + farFactor * 0.14,
            dx: Math.cos(angle) * distance,
            dy: Math.sin(angle) * distance,
            perpX: -Math.sin(angle) * curl,
            perpY: Math.cos(angle) * curl,
            gravityY,
            baseAngle: rand() * Math.PI * 2,
            spin: (rand() - 0.5) * 5.2,
            size,
            endScale: 0.28 + rand() * 0.78,
            shape: Math.floor(rand() * shapeBank.length),
            color,
          })
        }
      }

      return sampled
    }

    let step = baseStep
    let candidate = sampleParticles(step)
    let guard = 0
    while (candidate.length > targetMaxParticles && guard < 5) {
      step *= 1.18
      candidate = sampleParticles(step)
      guard += 1
    }

    particles = candidate

    // Precompute serrated tooth offsets for the clip edge
    const clipSteps = Math.max(14, Math.ceil(boxH / 3))
    const toothRand = mulberry32(31337)
    teethOffsets = Array.from({ length: clipSteps + 1 }, () => (toothRand() - 0.5) * 0.032)

    ready = particles.length > 0
    if (ready) {
      titleElement.classList.add('is-canvas-active')
      lastDrawnProgress = -1
      renderFrame(currentProgress)
    }
  }

  const renderFrame = (progress) => {
    if (destroyed || !ready) return

    const clamped = clamp(progress, 0, 1)
    if (clamped === lastDrawnProgress) return
    lastDrawnProgress = clamped

    const { introW, introH, titleX, titleY, titleW, titleH, bleed, boxW, boxH, dpr } = metrics

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvasElement.width, canvasElement.height)

    if (clamped >= 1) {
      return
    }

    const waveFront = 1.14 - clamped * 1.32

    // 1. Draw the intact portion of "MY PROJECTS" clipped along the jagged right-to-left erosion wave
    if (waveFront > -0.14) {
      if (clamped <= 0.001) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.drawImage(offscreenCanvas, titleX - bleed, titleY - bleed, boxW, boxH)
      } else {
        ctx.save()
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.beginPath()
        ctx.moveTo(titleX - bleed, titleY - bleed)

        const steps = teethOffsets.length - 1
        for (let i = 0; i <= steps; i++) {
          const localY = (i / steps) * boxH
          const ny = clamp((localY - bleed) / titleH, 0, 1)
          const cutNx = waveFront - edgeShift(ny) + teethOffsets[i]
          const localX = bleed + cutNx * titleW
          ctx.lineTo(titleX - bleed + localX, titleY - bleed + localY)
        }

        ctx.lineTo(titleX - bleed, titleY - bleed + boxH)
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(offscreenCanvas, titleX - bleed, titleY - bleed, boxW, boxH)
        ctx.restore()
      }
    }

    // 2. Draw dispersing irregular fragments when disintegration has begun
    if (clamped <= 0.001) return

    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i]
      const raw = pt.effX - waveFront
      if (raw <= 0) continue

      const t = raw / pt.life
      if (t >= 1) continue

      const eased = 1 - Math.pow(1 - t, 2.15)
      const curlWave = Math.sin(t * Math.PI)
      const x = pt.originX + pt.dx * eased + pt.perpX * curlWave
      const y = pt.originY + pt.dy * eased + pt.perpY * curlWave + pt.gravityY * t * t

      if (x < -40 || x > introW + 40 || y < -40 || y > introH + 40) continue

      const alpha = t < 0.12 ? 1 : Math.max(0, 1 - Math.pow((t - 0.12) / 0.88, 1.35))
      if (alpha <= 0.01) continue

      const rot = pt.baseAngle + pt.spin * eased
      const scale = 1 - (1 - pt.endScale) * eased
      const s = pt.size * scale * dpr
      const cos = Math.cos(rot) * s
      const sin = Math.sin(rot) * s

      ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr)
      ctx.globalAlpha = alpha
      ctx.fillStyle = t < 0.07 ? '#302426' : pt.color

      const vertices = shapeBank[pt.shape]
      ctx.beginPath()
      ctx.moveTo(vertices[0][0], vertices[0][1])
      for (let v = 1; v < vertices.length; v++) {
        ctx.lineTo(vertices[v][0], vertices[v][1])
      }
      ctx.closePath()
      ctx.fill()
    }

    ctx.globalAlpha = 1
  }

  const scheduleRender = () => {
    if (destroyed || !ready || document.hidden) return
    if (currentProgress === lastDrawnProgress) return
    if (rafId !== null) return

    rafId = window.requestAnimationFrame(() => {
      rafId = null
      renderFrame(currentProgress)
    })
  }

  const init = async () => {
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready
      }
    } catch {
      // Fallback gracefully if FontFaceSet check fails
    }
    if (!destroyed) {
      buildParticleField(true)
    }
  }

  init()

  return {
    setProgress(progress) {
      currentProgress = clamp(progress, 0, 1)
      scheduleRender()
    },
    refresh() {
      buildParticleField(false)
    },
    pause() {
      cancelFrame()
    },
    resume() {
      scheduleRender()
    },
    destroy() {
      destroyed = true
      cancelFrame()
      titleElement.classList.remove('is-canvas-active')
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvasElement.width, canvasElement.height)
      particles = []
      teethOffsets = []
    },
  }
}
