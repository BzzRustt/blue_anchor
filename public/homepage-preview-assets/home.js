const phoneHeader = label => `<div class="ui-top">scanme. <span>${label}</span></div>`
const panel = (label, title, body) => `<div class="ui-pad"><small>${label}</small><h3>${title}</h3>${body}</div>`
const person = (initials, name, role) => `<div class="ui-person"><b>${initials}</b><span>${name}<small>${role}</small></span></div>`
const demoButton = label => `<div class="ui-cta">${label}</div>`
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
    {
      label: 'Set up', title: 'Create the event',
      description: 'Add the event name and venue, then choose the questions that help guests introduce themselves.',
      html: phoneHeader('Events') + panel('EVENT SETUP', 'London Founders Connect', '<p>The Glasshouse · London</p><div class="ui-field">What are you working on?</div><div class="ui-field">Who are you hoping to meet?</div>' + demoButton('Preview event')),
    },
    {
      label: 'Make badges', title: 'Give everyone a badge',
      description: 'Prepare printable QR badges with a number guests can recognise and look up.',
      html: phoneHeader('Events') + panel('LONDON FOUNDERS CONNECT', 'Numbered badges', '<p>One badge per guest.</p>' + person('F', 'F-024', 'Amara Okafor') + person('D', 'D-025', 'Daniel Reed') + demoButton('Print badges')),
    },
    {
      label: 'Preview', title: 'See what your guests see',
      description: 'Open the event preview and check the guest experience before publishing.',
      html: phoneHeader('Event preview') + '<div class="ui-banner"><small>THE GLASSHOUSE · LONDON</small><strong>London Founders Connect</strong></div>' + panel('GUEST INTRODUCTION', 'Tell the room about yourself', '<div class="ui-field">Who are you hoping to meet?</div>' + demoButton('Preview guest card')),
    },
  ],
  guest: [people, intro, follow],
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const dialog = document.querySelector('#walkthrough')
const demoByElement = new Map()
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const demo = demoByElement.get(entry.target)
    demo.inView = entry.isIntersecting && entry.intersectionRatio >= 0.35
    schedule(demo)
  }
}, { threshold: 0.35 })

function draw(demo) {
  demo.screen.innerHTML = `<div class="screen-change">${demo.steps[demo.index].html}</div>`
  demo.stepButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === demo.index)))
  demo.play.textContent = demo.playing ? 'Pause' : 'Play'
  demo.play.setAttribute('aria-label', `${demo.playing ? 'Pause' : 'Play'} ${demo.name === 'hero' ? 'hero' : demo.name} demo`)
}

function schedule(demo) {
  clearTimeout(demo.timer)
  if (!demo.playing || !demo.inView || document.hidden || dialog.open) return
  demo.timer = setTimeout(() => {
    demo.index = (demo.index + 1) % demo.steps.length
    draw(demo)
    schedule(demo)
  }, demo.name === 'hero' ? 2800 : 3200)
}

for (const element of document.querySelectorAll('[data-demo]')) {
  const name = element.dataset.demo
  const demo = {
    name, steps: flows[name], index: 0, timer: undefined, playing: !reduced.matches, inView: false,
    play: element.querySelector('[data-play]'), screen: element.querySelector('[data-screen]'), stepButtons: [],
  }
  const controls = element.querySelector('.demo-steps')
  demo.stepButtons = demo.steps.map((step, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = step.label
    button.addEventListener('click', () => {
      demo.index = index
      demo.playing = false
      draw(demo)
      schedule(demo)
    })
    controls.append(button)
    return button
  })
  demo.play.addEventListener('click', () => {
    demo.playing = !demo.playing
    draw(demo)
    schedule(demo)
  })
  draw(demo)
  element.querySelector('[data-controls]').hidden = false
  demoByElement.set(element, demo)
  observer.observe(element)
}

const refreshTimers = () => demoByElement.forEach(schedule)
document.addEventListener('visibilitychange', refreshTimers)
reduced.addEventListener('change', event => {
  if (!event.matches) return
  for (const demo of demoByElement.values()) {
    demo.playing = false
    draw(demo)
    schedule(demo)
  }
})

const previous = dialog.querySelector('[data-previous]')
const next = dialog.querySelector('[data-next]')
const modalScreen = dialog.querySelector('[data-screen]')
const modalStep = dialog.querySelector('#walkthrough-step')
let modalSteps = []
let modalIndex = 0
let opener

function drawModal() {
  const step = modalSteps[modalIndex]
  modalScreen.innerHTML = step.html
  dialog.querySelector('#walkthrough-progress').textContent = `Step ${modalIndex + 1} of ${modalSteps.length}`
  modalStep.textContent = step.title
  dialog.querySelector('#walkthrough-copy').textContent = step.description
  previous.disabled = modalIndex === 0
  next.textContent = modalIndex === modalSteps.length - 1 ? 'Done' : 'Next'
}

modalStep.tabIndex = -1
for (const button of document.querySelectorAll('[data-open]')) {
  button.hidden = false
  button.addEventListener('click', () => {
    opener = button
    modalSteps = flows[button.dataset.open]
    modalIndex = 0
    dialog.querySelector('#walkthrough-title').textContent = button.dataset.open === 'organiser' ? 'Set up London Founders Connect' : 'Meet Amara at London Founders Connect'
    drawModal()
    dialog.showModal()
    refreshTimers()
  })
}
previous.addEventListener('click', () => {
  modalIndex--
  drawModal()
  modalStep.focus({ preventScroll: true })
})
next.addEventListener('click', () => {
  if (modalIndex === modalSteps.length - 1) {
    dialog.close()
    return
  }
  modalIndex++
  drawModal()
  modalStep.focus({ preventScroll: true })
})
dialog.addEventListener('close', () => {
  opener?.focus({ preventScroll: true })
  refreshTimers()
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
