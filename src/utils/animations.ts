// Ripple effect on .btn clicks
export function initRipple() {
  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('.btn') as HTMLElement | null
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height) * 2
    const x = e.clientX - rect.left - size / 2
    const y = e.clientY - rect.top - size / 2
    const ripple = document.createElement('span')
    ripple.className = 'ripple'
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;position:absolute;`
    btn.appendChild(ripple)
    ripple.addEventListener('animationend', () => ripple.remove())
  })
}

// Scroll-reveal for .reveal and .reveal-stagger elements
export function initScrollReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        obs.unobserve(entry.target)
      }
    })
  }, { threshold: 0.1 })

  const observe = () => {
    document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => obs.observe(el))
  }

  observe()
  // Re-observe on route changes (MutationObserver)
  const mut = new MutationObserver(observe)
  mut.observe(document.body, { childList: true, subtree: true })
}
