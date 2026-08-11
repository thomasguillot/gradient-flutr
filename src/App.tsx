import { AnimatePresence, motion } from 'motion/react'
import { Header } from '@/components/Header'
import { Stage } from '@/components/Stage'
import { ControlPanel } from '@/components/panel/ControlPanel'
import { Toaster } from '@/components/ui/sonner'
import { useGradientStore } from '@/store/useGradientStore'

export default function App() {
  const panelOpen = useGradientStore((s) => s.panelOpen)

  return (
    <div className="flex h-dvh w-dvw flex-col overflow-hidden bg-background text-foreground">
      <Header />
      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1">
          <Stage />
        </main>
        <AnimatePresence initial={false}>
          {panelOpen && (
            <motion.aside
              initial={{ width: 0 }}
              animate={{ width: 340 }}
              exit={{ width: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="flex-none overflow-hidden"
              id="panel-root"
            >
              {/* Fixed inner width so content doesn't squish during the animation */}
              <div className="h-full w-[340px] overflow-y-auto">
                <ControlPanel />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      <Toaster />
    </div>
  )
}
