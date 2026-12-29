const installButton = document.getElementById('downloadApp')
let invitation
window.addEventListener('beforeinstallprompt', (event) => {
  if (matchMedia('(display-mode: standalone)').matches) return
  event.preventDefault()
  invitation = event
  installButton.hidden = false
})
installButton.onclick = async () => {
  if (!invitation) return
  const current = invitation
  invitation = null
  installButton.hidden = true
  await current.prompt()
}
window.addEventListener('appinstalled', () => {
  invitation = null
  installButton.hidden = true
})
