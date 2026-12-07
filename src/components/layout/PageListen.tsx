import { useEffect, useRef } from 'react'
import { SpeakerHigh, Stop } from '@phosphor-icons/react'
import { useInRouterContext, useLocation } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useTranslation } from '../../i18n'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis'
import { joinSpeechLines, visiblePageText } from '../../lib/page-speech'

interface PageListenProps {
  pageKey?: string
  className?: string
  variant?: 'secondary' | 'ghost'
}

function ListenControl({ pageKey, className, variant = 'secondary' }: PageListenProps) {
  const { t, language } = useTranslation()
  const { isSupported, isSpeaking, speak, stop } = useSpeechSynthesis(language)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop, pageKey])

  if (!isSupported) return null

  return (
    <div ref={wrapperRef} data-no-read className={className}>
      <Button
        size="compact"
        variant={isSpeaking ? 'primary' : variant}
        className="min-h-11"
        icon={isSpeaking ? <Stop weight="fill" /> : <SpeakerHigh />}
        onClick={() => {
          if (isSpeaking) {
            stop()
            return
          }
          const mainEl = wrapperRef.current?.closest('main') ?? document.querySelector('main')
          const actionsEl = mainEl?.parentElement?.querySelector('aside') ?? document.querySelector('aside')
          const lines = visiblePageText(mainEl, actionsEl)
          const text = joinSpeechLines(lines)
          if (text) speak(text, language)
        }}
      >
        {isSpeaking ? t.voice.stopReading : t.voice.listenPage}
      </Button>
    </div>
  )
}

function RoutedPageListen(props: PageListenProps) {
  const location = useLocation()
  return (
    <ListenControl
      {...props}
      pageKey={`${location.pathname}${location.search}:${props.pageKey ?? ''}`}
    />
  )
}

export function PageListen(props: PageListenProps) {
  const inRouter = useInRouterContext()
  return inRouter ? <RoutedPageListen {...props} /> : <ListenControl {...props} />
}
