const capture = (name, description) => `<img class="product-capture" src="/homepage-preview-assets/event-${name}.webp" width="540" height="970" alt="${description}">`

const badge = {
  label: 'Scan a badge', title: 'Open the event in your browser',
  description: 'Daniel notices F-024 on Amara’s badge and opens the event in his phone browser.',
  html: document.querySelector('.opening-shot').outerHTML,
}
const people = {
  label: 'Find people', title: 'See who’s in the room',
  description: 'In the attendee directory, Daniel can look up Amara by name or by the number on her badge.',
  html: capture('directory', 'ScanMe attendee directory showing Amara Okafor, badge F-024'),
}
const intro = {
  label: 'View profile', title: 'Find a reason to say hello',
  description: 'Amara is building tools for independent businesses and is looking to meet product designers. Daniel designs products for early-stage teams.',
  html: capture('profile', 'Amara’s event card shows her company, what she does and who she wants to meet'),
}
const follow = {
  label: 'Follow up', title: 'Keep the conversation going',
  description: 'After Amara accepts his connection request, Daniel can pick up their conversation in ScanMe messages.',
  html: capture('chat', 'Daniel and Amara agree to pick up their conversation after the event'),
}
const flows = {
  hero: [badge, people, intro, follow],
  organiser: [
    { label: 'Create your event', description: 'Add the date, venue and a prompt for introductions.', clip: 'organiser-create' },
    { label: 'Prepare numbered badges', description: 'Give each guest a QR badge they can recognise and share.', clip: 'organiser-badges' },
    { label: 'Preview the guest view', description: 'See the attendee directory and check what a scan opens.', clip: 'organiser-directory' },
  ],
  personal: [
    { label: 'Build your profile', description: 'Add what you do and who you’d like to meet.', clip: 'personal-profile' },
    { label: 'Choose a Mode', description: 'Decide whether to share an introduction, your work or a quick question.', clip: 'personal-mode' },
    { label: 'Share your QR', description: 'Keep the same code and preview what visitors see.', clip: 'personal-share' },
  ],
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const demos = new Map()
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const demo = demos.get(entry.target)
    demo.inView = entry.isIntersecting && entry.intersectionRatio >= 0.35
    syncPlayback(demo)
  }
}, { threshold: 0.35 })

function draw(demo) {
  const step = demo.steps[demo.index]
  if (demo.name === 'hero') {
    demo.screen.innerHTML = `<div class="screen-change">${step.html}</div>`
  } else {
    const oldLayer = demo.screen.lastElementChild
    demo.video?.pause()
    const layer = document.createElement('div')
    layer.className = 'clip-layer entering'
    const video = document.createElement('video')
    video.src = `/homepage-preview-assets/${step.clip}.mp4`
    video.poster = `/homepage-preview-assets/${step.clip}.webp`
    video.preload = 'none'
    video.muted = true
    video.playsInline = true
    video.setAttribute('aria-label', step.label + '. ' + step.description)
    video.addEventListener('ended', () => {
      if (demo.video === video && demo.playing && demo.inView && !document.hidden) advance(demo)
    })
    layer.append(video)
    demo.screen.append(layer)
    demo.video = video
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.remove('entering')))
    if (oldLayer) setTimeout(() => oldLayer.remove(), 440)
  }
  demo.buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === demo.index)))
  updatePlayLabel(demo)
}

function updatePlayLabel(demo) {
  demo.play.textContent = demo.playing ? 'Pause demo' : 'Play demo'
  demo.play.setAttribute('aria-label', `${demo.playing ? 'Pause' : 'Play'} ${demo.name} demo`)
}

function advance(demo) {
  demo.index = (demo.index + 1) % demo.steps.length
  draw(demo)
  syncPlayback(demo)
}

function syncPlayback(demo) {
  const shouldPlay = demo.playing && demo.inView && !document.hidden
  clearTimeout(demo.timer)
  if (demo.video) {
    if (shouldPlay) {
      demo.video.loop = demo.manual
      const video = demo.video
      video.play().catch(error => {
        if (demo.video !== video || error.name === 'AbortError') return
        demo.playing = false
        updatePlayLabel(demo)
      })
    } else {
      demo.video.pause()
    }
  } else if (shouldPlay) {
    demo.timer = setTimeout(() => advance(demo), 2800)
  }
}

for (const element of document.querySelectorAll('[data-demo]')) {
  const name = element.dataset.demo
  const demo = {
    name, steps: flows[name], index: 0, playing: !reduced.matches, manual: false, inView: false,
    screen: element.querySelector('[data-screen]'), play: element.querySelector('[data-play]'), buttons: [],
  }
  const group = element.querySelector('.demo-steps, .feature-steps')
  demo.buttons = demo.steps.map((step, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    if (name === 'hero') {
      button.textContent = step.label
    } else {
      button.className = 'feature-step'
      button.innerHTML = `<span class="step-number" aria-hidden="true">${index + 1}</span><span><strong>${step.label}</strong><small>${step.description}</small></span>`
    }
    button.addEventListener('click', () => {
      demo.index = index
      demo.manual = name !== 'hero'
      demo.playing = demo.manual && !reduced.matches
      draw(demo)
      syncPlayback(demo)
    })
    group.append(button)
    return button
  })
  demo.play.addEventListener('click', () => {
    demo.playing = !demo.playing
    if (demo.playing) demo.manual = false
    updatePlayLabel(demo)
    syncPlayback(demo)
  })
  draw(demo)
  element.querySelector('[data-controls]').hidden = false
  const observed = element.querySelector('.showcase') || element
  demos.set(observed, demo)
  observer.observe(observed)
}

document.addEventListener('visibilitychange', () => demos.forEach(syncPlayback))
reduced.addEventListener('change', event => {
  if (!event.matches) return
  for (const demo of demos.values()) {
    demo.playing = false
    updatePlayLabel(demo)
    syncPlayback(demo)
  }
})

const reveal = document.querySelector('.reveal')
const phrases = [...reveal.children]
let pendingFrame = 0
function updateReveal() {
  if (pendingFrame) return
  pendingFrame = requestAnimationFrame(() => {
    pendingFrame = 0
    const progress = (innerHeight * 0.9 - reveal.getBoundingClientRect().top) / (innerHeight * 0.54)
    for (const [index, phrase] of phrases.entries()) {
      const local = Math.max(0, Math.min(1, progress * phrases.length - index))
      phrase.style.setProperty('--reveal-opacity', String(0.55 + 0.45 * local))
    }
  })
}
reveal.classList.add('is-enhanced')
addEventListener('scroll', updateReveal, { passive: true })
addEventListener('resize', updateReveal)
updateReveal()
