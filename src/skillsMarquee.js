import {
  siHtml5, siCss, siJavascript, siPhp, siLaravel, siMysql,
  siGit, siGithub, siFigma,
} from 'simple-icons'

const ICON_MAP = {
  HTML5: siHtml5, CSS3: siCss, JavaScript: siJavascript, PHP: siPhp,
  Laravel: siLaravel, MySQL: siMysql, Git: siGit, GitHub: siGithub, Figma: siFigma,
}

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])

const skillItem = (skill) => {
  const name = escapeHtml(skill.name)
  const icon = ICON_MAP[skill.name]
  const mark = escapeHtml(skill.mark || skill.name.slice(0, 2))
  const logo = icon
    ? `<svg viewBox="0 0 24 24" role="img" aria-label="${name} logo" shape-rendering="crispEdges"><path d="${icon.path}" fill="currentColor"/></svg>`
    : `<span class="evidence-tape__fallback" aria-hidden="true">${mark}</span>`
  return `<li class="evidence-tape__item" title="${name} / ${escapeHtml(skill.category || 'Tool')}"><span class="evidence-tape__logo">${logo}</span><span>${name}</span></li>`
}

const renderTape = (skills, index) => {
  const entries = skills.map(skillItem).join('')
  const speed = [34, 43, 38][index]
  const makeCycle = (hidden = false) => `
    <div class="evidence-tape__cycle"${hidden ? ' aria-hidden="true"' : ''}>
      ${Array.from({ length: 4 }, (_, sequence) => `
        <ul class="evidence-tape__list" role="list"${hidden || sequence > 0 ? ' aria-hidden="true"' : ''}>${entries}</ul>
      `).join('')}
    </div>`
  return `
    <div class="evidence-tape evidence-tape--${index + 1}" style="--tape-speed:${speed}s;--tape-order:${index}" aria-label="Technology tools, moving marquee">
      <div class="evidence-tape__track${index === 1 ? ' evidence-tape__track--reverse' : ''}">
        ${makeCycle()}
        ${makeCycle(true)}
      </div>
    </div>`
}

export const renderSkillsSection = (skills) => `
  <section class="skills-section" id="skills">
    <div class="skills-section__grid" aria-hidden="true"></div>
    <header class="skills-heading reveal">
      <span class="section-number">01 / 05</span>
      <div>
        <p class="eyebrow">Evidence locker / ${String(skills.length).padStart(2, '0')} tools logged</p>
        <h2>TOOLS OF<br><i>MY TRADE.</i></h2>
        <p class="skills-heading__copy">A working kit, documented at the scene.</p>
      </div>
      <span class="skills-heading__stamp" aria-hidden="true">CASE<br>001</span>
    </header>
    <div class="skills-scene reveal reveal--pixel" role="region" aria-label="Technology skills">
      ${renderTape(skills, 0)}
      ${renderTape(skills, 1)}
      ${renderTape(skills, 2)}
      <span class="skills-scene__marker skills-scene__marker--a" aria-hidden="true">+</span>
      <span class="skills-scene__marker skills-scene__marker--b" aria-hidden="true">+</span>
    </div>
    <p class="skills-section__caption mono">RESTRICTED AREA / CREATIVE WORK IN PROGRESS</p>
  </section>
`


