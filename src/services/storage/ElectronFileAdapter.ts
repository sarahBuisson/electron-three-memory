import type { Keybinds } from '@models/Keybinds'
import { DEFAULT_KEYBINDS } from '@models/Keybinds'
import type { SaveSlot } from '@models/SaveSlot'
import { DEFAULT_SAVE_SLOTS } from '@models/SaveSlot'
import type { Settings } from '@models/Settings'
import { DEFAULT_SETTINGS } from '@models/Settings'
import { cloneDecks, Deck, makeDefaultDecks } from '@components/gameplay/models/models'
import type { StoragePort } from './StoragePort'

// Stub adapter for the desktop runtime. Wire IPC later in preload/main.
export class ElectronFileAdapter implements StoragePort {
  private memoryDecks: Deck[] = makeDefaultDecks()

  private activeMemoryDeckId: number | null = this.memoryDecks[0]?.id ?? null

  getSettings(): Settings {
    return DEFAULT_SETTINGS
  }

  setSettings(settings: Settings): void {
    void settings
  }

  getKeybinds(): Keybinds {
    return DEFAULT_KEYBINDS
  }

  setKeybinds(keybinds: Keybinds): void {
    void keybinds
  }

  getSaveSlots(): SaveSlot[] {
    return DEFAULT_SAVE_SLOTS
  }

  setSaveSlots(slots: SaveSlot[]): void {
    void slots
  }

  getMemoryDecks(): Deck[] {
    return cloneDecks(this.memoryDecks)
  }

  setMemoryDecks(decks: Deck[]): void {
    this.memoryDecks = cloneDecks(decks)
  }

  getActiveMemoryDeckId(): number | null {
    return this.activeMemoryDeckId
  }

  setActiveMemoryDeckId(deckId: number | null): void {
    this.activeMemoryDeckId = deckId
  }
}
