if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const workers = navigator.serviceWorker
  let controller = workers.controller,
    pending = false,
    refreshing = false
  function applyUpdate() {
    if (
      !pending ||
      refreshing ||
      document.hidden ||
      document.body.dataset.view !== 'box' ||
      document.body.classList.contains('switching')
    )
      return
    refreshing = true
    location.reload()
  }
  workers.addEventListener('controllerchange', () => {
    const next = workers.controller
    if (!next || next === controller) return
    pending = !!controller
    controller = next
    applyUpdate()
  })
  new MutationObserver(applyUpdate).observe(document.body, {
    attributes: true,
    attributeFilter: ['data-view', 'class'],
  })
  workers
    .register('./sw.js', { updateViaCache: 'none' })
    .then((registration) => {
      let checking = false
      async function check() {
        applyUpdate()
        if (
          checking ||
          document.hidden ||
          refreshing ||
          registration.installing ||
          !registration.active ||
          navigator.onLine === false
        )
          return
        checking = true
        try {
          await registration.update()
        } catch {
        } finally {
          checking = false
        }
      }
      document.addEventListener('visibilitychange', check)
      window.addEventListener('online', check)
      window.addEventListener('pageshow', (e) => {
        if (e.persisted) check()
      })
      setInterval(check, 60 * 60 * 1000)
      check()
    })
    .catch((error) => console.warn('Offline setup failed', error))
}
