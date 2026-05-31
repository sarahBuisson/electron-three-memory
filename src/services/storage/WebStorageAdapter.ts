import { STORAGE_KEYS } from '@config/storageKeys'
import type { Keybinds } from '@models/Keybinds'
import { DEFAULT_KEYBINDS } from '@models/Keybinds'
import type { SaveSlot } from '@models/SaveSlot'
import { DEFAULT_SAVE_SLOTS } from '@models/SaveSlot'
import type { Settings } from '@models/Settings'
import { DEFAULT_SETTINGS } from '@models/Settings'
import { Deck, Family, ImageCard, type Card, makeDefaultDecks, SoundCard } from '@components/gameplay/models/models'
import type { StoragePort } from './StoragePort'

function readJson<T>(key: string, fallback: T): T {
  const raw = window.localStorage.getItem(key)
  if (!raw) {
    return fallback
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value))
}

function normalizeCards(rawCards: unknown): Card[] {
  if (!Array.isArray(rawCards)) {
    return []
  }

  return rawCards
    .map((rawCard, index) => {
      if (!rawCard || typeof rawCard !== 'object') {
        return null
      }

      const data = rawCard as {
        id?: number
        name?: string
        kind?: string
        urlImage?: string
        urlSound?: string
      }

      const id = typeof data.id === 'number' ? data.id : index + 1
      const name = typeof data.name === 'string' ? data.name : ''
      if (data.kind === 'sound') {
        return new SoundCard(id, name, typeof data.urlSound === 'string' ? data.urlSound : '')
      }

      return new ImageCard(id, name, typeof data.urlImage === 'string' ? data.urlImage : '')
    })
    .filter((card): card is Card => Boolean(card))
}

function normalizeDecks(rawDecks: unknown): Deck[] {
  if (!Array.isArray(rawDecks)) {
    return makeDefaultDecks()
  }

  const decks = rawDecks
    .map((rawDeck, deckIndex) => {
      if (!rawDeck || typeof rawDeck !== 'object') {
        return null
      }

      const deckData = rawDeck as { id?: number; name?: string; families?: unknown[] }
      const deckId = typeof deckData.id === 'number' ? deckData.id : deckIndex + 1
      const deckName = typeof deckData.name === 'string' ? deckData.name : `Deck ${deckId}`

      const families = Array.isArray(deckData.families)
        ? deckData.families
            .map((rawFamily, familyIndex) => {
              if (!rawFamily || typeof rawFamily !== 'object') {
                return null
              }

              const familyData = rawFamily as { id?: number; name?: string; cards?: unknown[] }
              const familyId = typeof familyData.id === 'number' ? familyData.id : familyIndex + 1
              const familyName = typeof familyData.name === 'string' ? familyData.name : `Famille ${familyId}`
              return new Family(familyId, familyName, normalizeCards(familyData.cards))
            })
            .filter((family): family is Family => Boolean(family))
        : []

      return new Deck(deckId, deckName, families)
    })
    .filter((deck): deck is Deck => Boolean(deck))

  if (decks.length === 0) {
    return makeDefaultDecks()
  }

  return decks
}

export class WebStorageAdapter implements StoragePort {
  getSettings(): Settings {
    return readJson(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  }

  setSettings(settings: Settings): void {
    writeJson(STORAGE_KEYS.settings, settings)
  }

  getKeybinds(): Keybinds {
    return readJson(STORAGE_KEYS.keybinds, DEFAULT_KEYBINDS)
  }

  setKeybinds(keybinds: Keybinds): void {
    writeJson(STORAGE_KEYS.keybinds, keybinds)
  }

  getSaveSlots(): SaveSlot[] {
    return readJson(STORAGE_KEYS.saveSlots, DEFAULT_SAVE_SLOTS)
  }

  setSaveSlots(slots: SaveSlot[]): void {
    writeJson(STORAGE_KEYS.saveSlots, slots)
  }

  getMemoryDecks(): Deck[] {
    return normalizeDecks(readJson(STORAGE_KEYS.memoryDecks, makeDefaultDecks()))
  }

  setMemoryDecks(decks: Deck[]): void {
    writeJson(STORAGE_KEYS.memoryDecks, decks)
  }

  getActiveMemoryDeckId(): number | null {
    const raw = readJson<number | null>(STORAGE_KEYS.activeMemoryDeckId, null)
    return typeof raw === 'number' ? raw : null
  }

  setActiveMemoryDeckId(deckId: number | null): void {
    writeJson(STORAGE_KEYS.activeMemoryDeckId, deckId)
  }
}
