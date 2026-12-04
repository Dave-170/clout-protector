// Landing page entry. Fonts are bundled with the site; nothing loads from a third party.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import './scrollcraft.css'
import './landing.css'
import './scrollcraft.js'
import { startLanding } from './landing'

document.documentElement.classList.add('cp-js')
window.ScrollCraft.mount(document.body)
startLanding()
