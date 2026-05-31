import { describe, expect, it } from 'vitest'
import { Deck, Family, ImageCard, SoundCard } from '@components/gameplay/models/models'
import { buildPlayCards, pickTwo, shuffle } from './gameplayService'
function makeDeck(): Deck {
  return new Deck(1, 'Test deck', [
    new Family(1, 'Family A', [
      new ImageCard(1, 'Cat', 'cat.png'),
      new SoundCard(2, 'Cat sound', 'cat.ogg'),
      new SoundCard(3, 'Cat 3', 'cat.ogg'),
    ]),
    new Family(2, 'Family B', [new ImageCard(3, 'Guitar', 'guitar.png')]),
  ])
}
describe('gameplayService', () => {
  it('shuffle returns a new array and preserves members', () => {
    const values = [1, 2, 3, 4]
    const shuffled = shuffle(values, () => 0.5)
    expect(shuffled).toHaveLength(values.length)
    expect(shuffled.slice().sort()).toEqual(values.slice().sort())
    expect(shuffled).not.toBe(values)
  })
  it('pickTwo duplicates the card when a family contains one card', () => {
    const onlyCard = new ImageCard(10, 'Single', 'single.png')
    const picked = pickTwo([onlyCard])
    expect(picked).toEqual([onlyCard, onlyCard])
  })

  it('buildPlayCards creates doubled play cards with unique runtime ids', () => {
    let idCounter = 0
    const deck = makeDeck();
    const cards = buildPlayCards(deck, {
      createRuntimeId: () => `id-${idCounter++}`,
      random: () => 0.5,
    })
    // 2 source cards per family, duplicated => 8 cards for 2 families.
    expect(cards).toHaveLength(8)
    const runtimeIds = new Set(cards.map((card) => card.runtimeId))
    expect(runtimeIds.size).toBe(cards.length)
    const byPairKey = cards.reduce<Map<string, number>>((acc, card) => {
      acc.set(card.pairKey, (acc.get(card.pairKey) ?? 0) + 1)
      return acc
    }, new Map())
    // Current behavior uses family.id as pair key.
    expect(byPairKey.get('1')).toBe(4)
    expect(byPairKey.get('2')).toBe(4)
  })
})
