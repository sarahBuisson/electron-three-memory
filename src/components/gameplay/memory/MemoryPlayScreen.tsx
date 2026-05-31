import { Suspense, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { MathUtils, TextureLoader, type Group, type Texture } from 'three'
import type { Deck, Card } from '@components/gameplay/models/models'
import { isImageCard, isSoundCard } from '@components/gameplay/models/models'
import { buildPlayCards, type PlayCard } from '@services/game/gameplayService'

interface MemoryPlayScreenProps {
  deck: Deck
  onBackToInit: () => void
  onBackToMenu: () => void
}

interface PositionedPlayCard extends PlayCard {
  position: [number, number, number]
}

interface MemoryBoardCardProps {
  item: PositionedPlayCard
  isOpen: boolean
  isMatched: boolean
  locked: boolean
  onFlip: (runtimeId: string) => void
}

interface MemorySceneProps {
  cards: PositionedPlayCard[]
  flippedIds: string[]
  matchedIds: Set<string>
  locked: boolean
  onFlip: (runtimeId: string) => void
}

interface ImageCardFrontProps {
  url: string
  title: string
}


function playFlipSound(card: Card): void {
  if (!isSoundCard(card) || !card.urlSound.trim()) {
    return
  }

  const audio = new Audio(card.urlSound)
  void audio.play().catch(() => {
    // Ignore blocked or failed audio in browser/electron.
  })
}

function createBoardLayout(cards: PlayCard[]): { positionedCards: PositionedPlayCard[]; cameraZ: number } {
  if (cards.length === 0) {
    return { positionedCards: [], cameraZ: 6 }
  }

  const columns = Math.ceil(Math.sqrt(cards.length))
  const rows = Math.ceil(cards.length / columns)
  const gapX = 1.65
  const gapY = 2.15
  const width = (columns - 1) * gapX
  const height = (rows - 1) * gapY
  const maxDimension = Math.max(width + 1.5, height + 2)
  const scale = maxDimension > 8 ? 8 / maxDimension : 1
  const cameraZ = Math.max(6.5, maxDimension * 0.9 + 4.5)

  return {
    positionedCards: cards.map((card, index) => {
      const column = index % columns
      const row = Math.floor(index / columns)
      return {
        ...card,
        position: [
          (column - (columns - 1) / 2) * gapX * scale,
          ((rows - 1) / 2 - row) * gapY * scale,
          0,
        ],
      }
    }),
    cameraZ,
  }
}

function MemoryBoardCard({ item, isOpen, isMatched, locked, onFlip }: MemoryBoardCardProps) {
  const groupRef = useRef<Group>(null)
  const [hovered, setHovered] = useState(false)
  const frontColor = isSoundCard(item.card) ? '#214b76' : '#365a2f'
  const accentColor = isSoundCard(item.card) ? '#7fd2ff' : '#9bf591'
  const bodyColor = isMatched ? '#556e3e' : isOpen ? '#304064' : '#111a34'
  const emissiveColor = isMatched ? '#2d6f1f' : hovered && !locked ? '#243f9b' : '#0a1021'
  const detailLabel = isImageCard(item.card) ? 'IMAGE' : 'SOUND'

  useFrame((_state, delta) => {
    if (!groupRef.current) {
      return
    }

    const targetRotation = isOpen ? Math.PI : 0
    const targetScale = hovered && !locked && !isMatched ? 1.06 : 1
    const targetLift = isMatched ? 0.18 : hovered && !locked ? 0.1 : 0

    groupRef.current.rotation.y = MathUtils.damp(groupRef.current.rotation.y, targetRotation, 8, delta)
    groupRef.current.scale.x = MathUtils.damp(groupRef.current.scale.x, targetScale, 9, delta)
    groupRef.current.scale.y = MathUtils.damp(groupRef.current.scale.y, targetScale, 9, delta)
    groupRef.current.scale.z = MathUtils.damp(groupRef.current.scale.z, targetScale, 9, delta)
    groupRef.current.position.z = MathUtils.damp(groupRef.current.position.z, item.position[2] + targetLift, 10, delta)
  })

  return (
    <group
      ref={groupRef}
      position={item.position}
      onClick={() => onFlip(item.runtimeId)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.15, 1.6, 0.14]} />
        <meshStandardMaterial color={bodyColor} emissive={emissiveColor} metalness={0.15} roughness={0.42} />
      </mesh>

      <mesh position={[0, 0, 0.073]}>
        <planeGeometry args={[0.95, 1.38]} />
        <meshStandardMaterial color="#19264d" emissive={hovered ? '#273e83' : '#101936'} />
      </mesh>
      <Text
        position={[0, 0.02, 0.08]}
        fontSize={0.52}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="./font/Roboto_Condensed-Black.ttf"
      >
        ?
      </Text>

      <group rotation={[0, Math.PI, 0]} position={[0, 0, -0.073]}>
        <mesh>
          <planeGeometry args={[0.95, 1.38]} />
          <meshStandardMaterial color={frontColor} emissive={isMatched ? '#2f7a27' : '#14233e'} />
        </mesh>
        {isImageCard(item.card) ? (
          <ImageCardFront url={item.card.urlImage} title={item.card.name || 'Sans nom'} />
        ) : (
          <>
            <mesh position={[0, 0.43, 0.001]}>
              <planeGeometry args={[0.7, 0.2]} />
              <meshStandardMaterial color={accentColor} />
            </mesh>
            <Text
              position={[0, 0.43, 0.01]}
              fontSize={0.1}
              color="#08111f"
              anchorX="center"
              anchorY="middle"
              font="./font/Roboto_Condensed-Black.ttf"
            >
              {detailLabel}
            </Text>
            <Text
              position={[0, 0.02, 0.01]}
              fontSize={0.14}
              maxWidth={0.78}
              lineHeight={1.1}
              textAlign="center"
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              font="./font/Roboto_Condensed-Black.ttf"
            >
              {item.card.name || 'Sans nom'}
            </Text>
            <Text
              position={[0, -0.47, 0.01]}
              fontSize={0.08}
              maxWidth={0.78}
              textAlign="center"
              color="#d8e4ff"
              anchorX="center"
              anchorY="middle"
              font="./font/Roboto_Condensed-Black.ttf"
            >
              Memo audio
            </Text>
          </>
        )}
      </group>
    </group>
  )
}

function MemoryScene({ cards, flippedIds, matchedIds, locked, onFlip }: MemorySceneProps) {
  return (
    <>
      <color attach="background" args={['#050814']} />
      <fog attach="fog" args={['#050814', 10, 24]} />
      <ambientLight intensity={1.3} />
      <directionalLight position={[4, 7, 6]} intensity={1.6} castShadow />
      <pointLight position={[-6, 2, 4]} intensity={1.8} color="#6ea2ff" />
      <pointLight position={[6, -2, 3]} intensity={1.2} color="#72f0ff" />

      <mesh position={[0, -4.8, -1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#07101f" roughness={0.95} metalness={0.05} />
      </mesh>

      {cards.map((item) => (
        <MemoryBoardCard
          key={item.runtimeId}
          item={item}
          isOpen={flippedIds.includes(item.runtimeId) || matchedIds.has(item.runtimeId)}
          isMatched={matchedIds.has(item.runtimeId)}
          locked={locked}
          onFlip={onFlip}
        />
      ))}
    </>
  )
}

export function MemoryPlayScreen({ deck, onBackToInit, onBackToMenu }: MemoryPlayScreenProps) {
  const [cards, setCards] = useState<PlayCard[]>(() => buildPlayCards(deck))
  const [flippedIds, setFlippedIds] = useState<string[]>([])
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set())
  const [playedSoundKeys, setPlayedSoundKeys] = useState<Set<string>>(new Set())
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  const { positionedCards, cameraZ } = useMemo(() => createBoardLayout(cards), [cards])
  const won = useMemo(() => matchedIds.size > 0 && matchedIds.size === cards.length, [cards.length, matchedIds.size])

  const resetGame = () => {
    setCards(buildPlayCards(deck))
    setFlippedIds([])
    setMatchedIds(new Set())
    setPlayedSoundKeys(new Set())
    setMoves(0)
    setLocked(false)
  }

  const onFlip = (runtimeId: string) => {
    if (locked || flippedIds.includes(runtimeId) || matchedIds.has(runtimeId)) {
      return
    }

    const currentCard = cards.find((card) => card.runtimeId === runtimeId)
    if (!currentCard) {
      return
    }

    if (isSoundCard(currentCard.card) && !playedSoundKeys.has(currentCard.pairKey)) {
      playFlipSound(currentCard.card)
      setPlayedSoundKeys((prev) => {
        const next = new Set(prev)
        next.add(currentCard.pairKey)
        return next
      })
    }

    if (flippedIds.length === 0) {
      setFlippedIds([runtimeId])
      return
    }

    if (flippedIds.length > 1) {
      return
    }

    const firstId = flippedIds[0]
    const firstCard = cards.find((card) => card.runtimeId === firstId)
    if (!firstCard) {
      setFlippedIds([runtimeId])
      return
    }

    const nextFlipped = [firstId, runtimeId]
    setFlippedIds(nextFlipped)
    setMoves((prev) => prev + 1)

    if (firstCard.pairKey === currentCard.pairKey) {
      setTimeout(() => {
        setMatchedIds((prev) => {
          const next = new Set(prev)
          next.add(firstId)
          next.add(runtimeId)
          return next
        })
        setFlippedIds([])
      }, 260)
      return
    }

    setLocked(true)
    setTimeout(() => {
      setFlippedIds([])
      setLocked(false)
    }, 900)
  }

  return (
    <section className="memory-play memory-play--three" aria-label="Jeu memory Three.js">
      <div className="memory-play__viewport">
        <Canvas camera={{ position: [0, 0.3, cameraZ], fov: 44 }} shadows dpr={[1, 1.5]} gl={{ antialias: true }}>
          <Suspense fallback={null}>
            <MemoryScene
              cards={positionedCards}
              flippedIds={flippedIds}
              matchedIds={matchedIds}
              locked={locked}
              onFlip={onFlip}
            />
          </Suspense>
        </Canvas>

        <div className="memory-play__overlay">
          <header className="memory-play__header">
            <span className="memory-play__eyebrow">Three.js gameplay</span>
            <h2>{deck.name}</h2>
            <p>Coups: {moves}</p>
          </header>

          <div className="memory-play__actions">
            <button type="button" className="memory-btn" onClick={resetGame}>
              Rejouer
            </button>
            <button type="button" className="memory-btn" onClick={onBackToInit}>
              Changer de deck
            </button>
            <button type="button" className="memory-btn" onClick={onBackToMenu}>
              Retour menu
            </button>
          </div>

          {won && (
            <p className="memory-play__win" role="status" aria-live="polite">
              Bravo, toutes les paires sont trouvees.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function ImageCardFront({ url, title }: ImageCardFrontProps) {
  const texture = useLoader(TextureLoader, url) as Texture

  return (
    <>
      <mesh position={[0, 0.06, 0.001]}>
        <planeGeometry args={[0.84, 1.08]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <Text
        position={[0, -0.56, 0.01]}
        fontSize={0.08}
        maxWidth={0.78}
        textAlign="center"
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="./font/Roboto_Condensed-Black.ttf"
      >
        {title}
      </Text>
    </>
  )
}
