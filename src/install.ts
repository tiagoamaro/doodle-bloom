import { find } from './shared/dom.ts'
const installButton = find<HTMLButtonElement>('#downloadApp')
interface InstallPrompt extends Event {
  prompt(): Promise<void>
}
declare global {
  interface WindowEventMap {
    beforeinstallprompt: InstallPrompt
  }
}
let invitation: InstallPrompt | null = null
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
