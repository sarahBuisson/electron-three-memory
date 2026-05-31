import type { Card, Deck } from '@components/gameplay/models/models'

export interface PlayCard {
  runtimeId: string
  pairKey: string
  card: Card
}

function defaultCreateRuntimeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function shuffle<T>(values: T[], random: () => number = Math.random): T[] {
  const nextValues = [...values]
  for (let i = nextValues.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    const temp = nextValues[i]
    nextValues[i] = nextValues[j]
    nextValues[j] = temp
  }

  return nextValues
}

export function pickTwo(cards: Card[], random: () => number = Math.random): Card[] {
  if (cards.length === 1) {
    return [cards[0], cards[0]]
  }

  return shuffle(cards, random).slice(0, 2)
}

interface BuildPlayCardsOptions {
  createRuntimeId?: () => string
  random?: () => number
}

export function buildPlayCards(deck: Deck, options: BuildPlayCardsOptions = {}): PlayCard[] {
  const createRuntimeId = options.createRuntimeId ?? defaultCreateRuntimeId
  const random = options.random ?? Math.random

  const sourceCards = deck.families
    .map((family) =>
      pickTwo(family.cards, random).map((card) => ({
        pairKey: `${family.id}`,
        card,
      })),
    )
    .flatMap((x) => x)

  const doubled = sourceCards.flatMap((source) => [
    {
      runtimeId: `pair${source.pairKey}-a-${createRuntimeId()}`,
      pairKey: source.pairKey,
      card: source.card,
    }
  ])

  return shuffle(doubled, random)
}

