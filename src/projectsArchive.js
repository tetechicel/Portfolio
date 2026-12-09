import gsap from 'gsap'
import { projectCategories, projects } from './data/projects.js'

const FOLDER_BACK_CLIP_SVG = `
  <svg class="folder-clip-defs" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="folder-back-clip" clipPathUnits="objectBoundingBox">
        <path d="M 0.04,0 L 0.355,0 C 0.395,0 0.415,0.0897 0.46,0.0897 L 0.955,0.0897 Q 1,0.0897 1,0.1517 L 1,0.9379 Q 1,1 0.955,1 L 0.045,1 Q 0,1 0,0.9379 L 0,0.0552 Q 0,0 0.04,0 Z" />
      </clipPath>
    </defs>
  </svg>
`

const TOPOGRAPHIC_CONTOUR_SVG = `
  <div class="projects-showcase__topo" aria-hidden="true">
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
      <g stroke="rgba(223, 237, 235, 0.055)" stroke-width="1" vector-effect="non-scaling-stroke">
        <path d="M-80 140 C 120 90, 260 190, 420 155 C 580 120, 690 25, 890 65 C 1080 102, 1220 195, 1520 130" />
        <path d="M-90 215 C 110 160, 290 265, 470 215 C 640 168, 720 75, 920 120 C 1110 162, 1250 255, 1530 195" />
        <path d="M-60 310 C 145 250, 320 345, 510 290 C 690 238, 760 140, 955 188 C 1135 232, 1290 325, 1520 275" />
        <path d="M-70 430 C 120 385, 295 450, 455 405 C 630 355, 760 275, 965 315 C 1150 352, 1280 435, 1520 390" />
        <path d="M-80 560 C 140 505, 310 590, 505 535 C 695 480, 815 395, 1020 438 C 1205 478, 1320 565, 1530 520" />
        <path d="M-60 690 C 165 635, 355 725, 550 668 C 735 614, 860 530, 1070 572 C 1245 608, 1350 690, 1520 650" />
        <path d="M-70 815 C 155 760, 360 845, 565 795 C 760 748, 885 660, 1105 705 C 1275 740, 1370 815, 1530 780" />
      </g>
      <g stroke="rgba(234, 203, 208, 0.045)" stroke-width="1" vector-effect="non-scaling-stroke">
        <path d="M120 355 C 195 295, 325 305, 375 375 C 425 445, 345 535, 235 525 C 135 516, 55 408, 120 355 Z" />
        <path d="M165 385 C 215 345, 300 350, 330 395 C 360 440, 310 495, 240 488 C 175 482, 125 418, 165 385 Z" />
        <path d="M980 205 C 1095 145, 1255 170, 1310 265 C 1360 352, 1275 455, 1135 445 C 1005 435, 895 250, 980 205 Z" />
        <path d="M1035 245 C 1115 202, 1225 220, 1260 282 C 1292 340, 1235 405, 1142 398 C 1055 390, 978 276, 1035 245 Z" />
        <path d="M565 565 C 675 510, 815 535, 860 620 C 902 700, 815 790, 695 778 C 580 766, 482 608, 565 565 Z" />
        <path d="M620 605 C 695 568, 785 585, 815 638 C 842 688, 788 742, 708 734 C 632 726, 566 632, 620 605 Z" />
      </g>
    </svg>
  </div>
`

export const formatProjectCount = (count) => (count === 1 ? '1 Project' : `${count} Projects`)

export const getProjectsByCategory = (categoryId) =>
  projects.filter((project) => project.category === categoryId)

const renderFolderCard = (category, icon) => {
  const count = getProjectsByCategory(category.id).length
  const countText = formatProjectCount(count)
  const displayLabel = ({ GAME: 'GAMES', 'WEB APP': 'WEB APPS', 'SELF PROJECT': 'SELF PROJECTS' })[category.id] || category.label

  return `
    <a
      href="${category.route}"
      class="folder-card folder-card--${category.id.toLowerCase().replaceAll(' ', '-')}"
      data-category-folder="${category.id}"
      data-category-route="${category.route}"
      aria-label="Open ${category.label} directory (${countText})"
    >
      <span class="folder-card__back" aria-hidden="true">
        <svg class="folder-card__back-rim" viewBox="0 0 400 290" preserveAspectRatio="none">
          <path
            d="M 16,0.6 L 142,0.6 C 158,0.6 166,26.6 184,26.6 L 382,26.6 Q 399.4,26.6 399.4,44 L 399.4,272 Q 399.4,289.4 382,289.4 L 18,289.4 Q 0.6,289.4 0.6,272 L 0.6,16 Q 0.6,0.6 16,0.6 Z"
            fill="none"
            stroke="rgba(255, 255, 255, 0.14)"
            stroke-width="1"
            vector-effect="non-scaling-stroke"
          />
        </svg>
        <span class="folder-card__tab-code">${category.code}</span>
      </span>
      <span class="folder-card__papers" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="folder-card__front">
        <span class="folder-card__top">
          <span class="folder-card__badge">PROJECT INDEX / ${category.code}</span>
          <span class="folder-card__pixels" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </span>
        <span class="folder-card__bottom">
          <span>
            <span class="folder-card__title">${displayLabel}</span>
            <span class="folder-card__count">${countText}</span>
          </span>
          <span class="folder-card__arrow" aria-hidden="true">${icon('external')}</span>
        </span>
      </span>
    </a>
  `
}

export const renderProjectsShowcase = (icon) => `
  <div class="projects-showcase">
    ${FOLDER_BACK_CLIP_SVG}
    ${TOPOGRAPHIC_CONTOUR_SVG}
    <div class="projects-showcase__inner">
      <div class="section-intro reveal">
        <span class="section-number">03 / 05</span>
        <div>
          <p class="eyebrow">Digital archive</p>
          <h2>SELECTED<br><i>FOLDERS.</i></h2>
          <p>Browse curated collections across games, web applications, and personal builds.</p>
        </div>
      </div>
      <div class="projects-showcase__rule" aria-hidden="true"><span>COLLECTIONS / 03</span><i></i><span>SELECT A DIRECTORY</span></div>
      <div class="folder-grid" role="group" aria-label="Project categories">
        ${projectCategories.map((category) => renderFolderCard(category, icon)).join('')}
      </div>
    </div>
  </div>
`

export const initProjectsArchive = ({ reducedMotion, onNavigate }) => {
  const showcase = document.querySelector('.projects-showcase')
  const folderGrid = showcase?.querySelector('.folder-grid')
  if (!showcase || !folderGrid) {
    return () => {}
  }

  const folderLinks = [...folderGrid.querySelectorAll('[data-category-route]')]
  const cleanups = []

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!reducedMotion && canHover) {
    folderLinks.forEach((link) => {
      const sheets = link.querySelectorAll('.folder-card__papers i')
      const arrow = link.querySelector('.folder-card__arrow')

      const onEnter = () => {
        gsap.to(link, { y: -7, rotation: -0.65, scale: 1.012, duration: 0.32, ease: 'power2.out', overwrite: 'auto' })
        gsap.to(sheets, { y: -3, duration: 0.32, ease: 'power2.out', stagger: 0.025, overwrite: 'auto' })
        gsap.to(arrow, { x: 3, y: -3, duration: 0.24, ease: 'power2.out', overwrite: 'auto' })
      }

      const onLeave = () => {
        gsap.to(link, { y: 0, rotation: 0, scale: 1, duration: 0.34, ease: 'power2.out', overwrite: 'auto' })
        gsap.to(sheets, { y: 0, duration: 0.34, ease: 'power2.out', stagger: 0.02, overwrite: 'auto' })
        gsap.to(arrow, { x: 0, y: 0, duration: 0.26, ease: 'power2.out', overwrite: 'auto' })
      }

      link.addEventListener('pointerenter', onEnter)
      link.addEventListener('pointerleave', onLeave)
      cleanups.push(() => {
        link.removeEventListener('pointerenter', onEnter)
        link.removeEventListener('pointerleave', onLeave)
      })
    })
  }

  folderLinks.forEach((link) => {
    const onClick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return
      }
      event.preventDefault()
      onNavigate(link.dataset.categoryRoute)
    }
    link.addEventListener('click', onClick)
    cleanups.push(() => link.removeEventListener('click', onClick))
  })

  return () => {
    cleanups.forEach((cleanup) => cleanup())
    gsap.set(folderLinks, { clearProps: 'all' })
  }
}
