document.addEventListener('submit', event => {
  event.preventDefault()
  event.stopImmediatePropagation()
}, true)
// Local files cannot fetch neighboring HTML via XHR. Load the same markup from a JS map.
if (location.protocol === 'file:') {
  document.write('<script src="local-pages.js"><\/script>')
  document.addEventListener('DOMContentLoaded', () => {
    const request = barba.request
    barba.request = (href, timeout, onError, cache, ...args) => {
      const url = new URL(href, location.href)
      const html = window.localPages[url.pathname.split('/').pop()]
      if (!html) return request(href, timeout, onError, cache, ...args)
      return Promise.resolve().then(() => {
        cache.update(href, {status:'fulfilled',target:href})
        return {html, url:{href,...barba.url.parse(href)}}
      })
    }
  })
}

// Start the introduction when its card enters view, including after Barba navigation.
const aboutPlayback = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) {
      target.pause()
      target.currentTime = 0
    } else {
      target.muted = true
      target.play().catch(() => {})
    }
  }
}, {threshold: 0.25})
function connectAboutVideo() {
  aboutPlayback.disconnect()
  document.querySelectorAll('[data-about-clip]').forEach(v => aboutPlayback.observe(v))
}
document.addEventListener('DOMContentLoaded', () => {
  connectAboutVideo()
  window.barba?.hooks.afterEnter(connectAboutVideo)
})
