import { lazy, Suspense, useMemo, useState } from 'react'
import { MemoryInitScreen } from '@components/gameplay/memory/MemoryInitScreen'
import { cloneDecks, makeDefaultDecks, type Deck } from '@components/gameplay/models/models'
import { RulesOverlay } from '@components/ui/RulesOverlay'
import { TitleScreen } from '@components/ui/TitleScreen'
import type { MenuActionId } from '@config/menuConfig'
import { flowService } from '@services/game/flowService'
import { runMenuAction } from '@services/game/menuService'
import { storageService } from '@services/storage/storageService'
import { loggerService } from '@services/utils/loggerService'
import type { GameFlowState } from '@models/GameFlowState'
import './App.css'

const MainMenuThree = lazy(async () => {
  const module = await import('@components/menu/MainMenuThree')
  return { default: module.MainMenuThree }
})

const MemoryPlayScreenLazy = lazy(async () => {
  const module = await import('@components/gameplay/memory/MemoryPlayScreen')
  return { default: module.MemoryPlayScreen }
})

function App() {
  const [screen, setScreen] = useState<GameFlowState>('title')
  const [rulesOpen, setRulesOpen] = useState(false)
  const [decks, setDecks] = useState<Deck[]>(() => {
    const storedDecks = storageService.getMemoryDecks()
    return storedDecks.length > 0 ? storedDecks : makeDefaultDecks()
  })
  const [activeDeckId, setActiveDeckId] = useState<number | null>(() => {
    const storedDeckId = storageService.getActiveMemoryDeckId()
    const storedDecks = storageService.getMemoryDecks()
    if (storedDeckId && storedDecks.some((deck) => deck.id === storedDeckId)) {
      return storedDeckId
    }

    return storedDecks[0]?.id ?? null
  })
  const keybinds = useMemo(() => storageService.getKeybinds(), [])

  const handleAction = (actionId: MenuActionId) => {
    runMenuAction(actionId, {
      onNewGame: () => {
        setRulesOpen(false)
        setScreen(flowService.goToInit())
        loggerService.info('Nouvelle partie: ecran init memory')
      },
      onRules: () => setRulesOpen(true),
      onOptions: () => loggerService.info('Options a implementer'),
      onQuit: () => setScreen(flowService.goToTitle()),
    })
  }

  const handleSaveDecks = (nextDecks: Deck[]) => {
    const clonedDecks = cloneDecks(nextDecks)
    setDecks(clonedDecks)
    storageService.setMemoryDecks(clonedDecks)

    if (!activeDeckId || !clonedDecks.some((deck) => deck.id === activeDeckId)) {
      const nextActiveId = clonedDecks[0]?.id ?? null
      setActiveDeckId(nextActiveId)
      storageService.setActiveMemoryDeckId(nextActiveId)
    }
  }

  const handleSelectDeck = (deckId: number) => {
    setActiveDeckId(deckId)
    storageService.setActiveMemoryDeckId(deckId)
  }

  const activeDeck = useMemo(
    () => decks.find((deck) => deck.id === activeDeckId) ?? decks[0] ?? null,
    [activeDeckId, decks],
  )

  return (
    <main className={`app-shell ${screen === 'menu' ? 'is-menu' : 'is-title'}`}>
      {screen === 'title' && (
        <TitleScreen
          onStart={() => {
            setRulesOpen(false)
            setScreen(flowService.goToMenu())
          }}
        />
      )}

      {screen === 'menu' && (
        <>
          <Suspense
            fallback={
              <div className="menu-loading" role="status" aria-live="polite">
                <span className="menu-loading__title">Chargement du menu 3D...</span>
                <span className="menu-loading__text">Preparation de la scene, des effets et des assets.</span>
              </div>
            }
          >
            <MainMenuThree keybinds={keybinds} onAction={handleAction} />
          </Suspense>

          <RulesOverlay open={rulesOpen} keybinds={keybinds} onClose={() => setRulesOpen(false)} />
        </>
      )}

      {screen === 'init' && (
        <MemoryInitScreen
          decks={decks}
          activeDeckId={activeDeckId}
          onSelectDeck={handleSelectDeck}
          onSaveDecks={handleSaveDecks}
          onStartGame={(deckId) => {
            handleSelectDeck(deckId)
            setScreen(flowService.goToGameplay())
          }}
          onBackToMenu={() => setScreen(flowService.goToMenu())}
        />
      )}

      {screen === 'gameplay' && activeDeck && (
        <Suspense
          fallback={
            <div className="menu-loading" role="status" aria-live="polite">
              <span className="menu-loading__title">Chargement du plateau Three.js...</span>
              <span className="menu-loading__text">Preparation des cartes, des lumières et de la scene.</span>
            </div>
          }
        >
          <MemoryPlayScreenLazy
            key={activeDeck.id}
            deck={activeDeck}
            onBackToInit={() => setScreen(flowService.goToInit())}
            onBackToMenu={() => setScreen(flowService.goToMenu())}
          />
        </Suspense>
      )}
    </main>
  )
}

export default App
