import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { toast } from 'sonner'
import { registerSW } from 'virtual:pwa-register'
import { Toaster } from '@/app/components/ui/sonner'
import { TooltipProvider } from '@/app/components/ui/tooltip'
import '@/styles/app.css'
import { App } from './App'

const updateApp = registerSW({
  immediate: true,
  onNeedRefresh() {
    toast('A new version of Clout Protector is ready.', {
      duration: Infinity,
      action: { label: 'Reload', onClick: () => void updateApp(true) },
    })
  },
})

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <App />
        <Toaster position="bottom-center" />
      </TooltipProvider>
    </MotionConfig>
  </StrictMode>,
)
