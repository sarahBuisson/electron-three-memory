import { useEffect, useMemo, useState } from 'react'
import {
  cloneDeck,
  Deck,
  Family,
  ImageCard,
  SoundCard,
  type Card,
  type CardKind,
  validateDeck,
} from '@components/gameplay/models/models'

interface MemoryInitScreenProps {
  decks: Deck[]
  activeDeckId: number | null
  onSelectDeck: (deckId: number) => void
  onSaveDecks: (decks: Deck[]) => void
  onStartGame: (deckId: number) => void
  onBackToMenu: () => void
}

function nextId(values: number[]): number {
  if (values.length === 0) {
    return 1
  }

  return Math.max(...values) + 1
}

function makeEmptyCard(cardId: number, kind: CardKind): Card {
  if (kind === 'sound') {
    return new SoundCard(cardId, '', '')
  }

  return new ImageCard(cardId, '', '')
}

function makeEmptyDeck(deckId: number): Deck {
  return new Deck(deckId, `Nouveau deck ${deckId}`, [new Family(1, '', [new ImageCard(1, '', '')])])
}

export function MemoryInitScreen({
  decks,
  activeDeckId,
  onSelectDeck,
  onSaveDecks,
  onStartGame,
  onBackToMenu,
}: MemoryInitScreenProps) {
  const [selectedDeckId, setSelectedDeckId] = useState<number | null>(activeDeckId ?? decks[0]?.id ?? null)
  const [draft, setDraft] = useState<Deck | null>(null)

  useEffect(() => {
    const fallbackId = activeDeckId ?? decks[0]?.id ?? null
    setSelectedDeckId((prev) => {
      if (prev && decks.some((deck) => deck.id === prev)) {
        return prev
      }
      return fallbackId
    })
  }, [activeDeckId, decks])

  useEffect(() => {
    if (!selectedDeckId) {
      setDraft(null)
      return
    }

    const selectedDeck = decks.find((deck) => deck.id === selectedDeckId)
    setDraft(selectedDeck ? cloneDeck(selectedDeck) : null)
  }, [decks, selectedDeckId])

  const validation = useMemo(() => {
    if (!draft) {
      return { valid: false, errors: ['Aucun deck selectionne.'] }
    }

    return validateDeck(draft)
  }, [draft])

  const updateDraft = (nextDraft: Deck | null) => {
    setDraft(nextDraft)
  }

  const selectDeck = (deckId: number) => {
    setSelectedDeckId(deckId)
    onSelectDeck(deckId)
  }

  const createDeck = () => {
    const newDeckId = nextId(decks.map((deck) => deck.id))
    const newDeck = makeEmptyDeck(newDeckId)
    onSaveDecks([...decks, newDeck])
    selectDeck(newDeck.id)
  }

  const deleteDeck = () => {
    if (!selectedDeckId) {
      return
    }

    const nextDecks = decks.filter((deck) => deck.id !== selectedDeckId)
    onSaveDecks(nextDecks)

    if (nextDecks.length > 0) {
      selectDeck(nextDecks[0].id)
      return
    }

    setSelectedDeckId(null)
  }

  const saveDeck = () => {
    if (!draft || !validation.valid) {
      return
    }

    const nextDecks = decks.map((deck) => (deck.id === draft.id ? cloneDeck(draft) : deck))
    onSaveDecks(nextDecks)
  }

  const startGame = () => {
    if (!selectedDeckId || !validation.valid) {
      return
    }

    onStartGame(selectedDeckId)
  }

  const addFamily = () => {
    if (!draft) {
      return
    }

    const familyId = nextId(draft.families.map((family) => family.id))
    updateDraft(new Deck(draft.id, draft.name, [...draft.families, new Family(familyId, '', [new ImageCard(1, '', '')])]))
  }

  const removeFamily = (familyId: number) => {
    if (!draft) {
      return
    }

    updateDraft(new Deck(draft.id, draft.name, draft.families.filter((family) => family.id !== familyId)))
  }

  const updateFamilyName = (familyId: number, name: string) => {
    if (!draft) {
      return
    }

    updateDraft(
      new Deck(
        draft.id,
        draft.name,
        draft.families.map((family) => (family.id === familyId ? new Family(family.id, name, family.cards) : family)),
      ),
    )
  }

  const addCard = (familyId: number) => {
    if (!draft) {
      return
    }

    updateDraft(
      new Deck(
        draft.id,
        draft.name,
        draft.families.map((family) => {
          if (family.id !== familyId) {
            return family
          }

          const cardId = nextId(family.cards.map((card) => card.id))
          return new Family(family.id, family.name, [...family.cards, new ImageCard(cardId, '', '')])
        }),
      ),
    )
  }

  const removeCard = (familyId: number, cardId: number) => {
    if (!draft) {
      return
    }

    updateDraft(
      new Deck(
        draft.id,
        draft.name,
        draft.families.map((family) => {
          if (family.id !== familyId) {
            return family
          }

          return new Family(
            family.id,
            family.name,
            family.cards.filter((card) => card.id !== cardId),
          )
        }),
      ),
    )
  }

  const updateCard = (familyId: number, cardId: number, updater: (card: Card) => Card) => {
    if (!draft) {
      return
    }

    updateDraft(
      new Deck(
        draft.id,
        draft.name,
        draft.families.map((family) => {
          if (family.id !== familyId) {
            return family
          }

          return new Family(
            family.id,
            family.name,
            family.cards.map((card) => (card.id === cardId ? updater(card) : card)),
          )
        }),
      ),
    )
  }

  return (
    <section className="memory-init" aria-label="Initialisation du memory">
      <header className="memory-init__header">
        <h2>Memory - Initialisation</h2>
        <p>Choisis, cree ou modifie un deck, puis lance la partie.</p>
      </header>

      <div className="memory-init__layout">
        <aside className="memory-init__sidebar">
          <h3>Decks en memoire</h3>
          <div className="memory-init__deck-list">
            {decks.map((deck) => (
              <button
                key={deck.id}
                type="button"
                className={deck.id === selectedDeckId ? 'memory-btn is-active' : 'memory-btn'}
                onClick={() => selectDeck(deck.id)}
              >
                {deck.name}
              </button>
            ))}
          </div>

          <div className="memory-init__sidebar-actions">
            <button type="button" className="memory-btn" onClick={createDeck}>
              Creer un deck
            </button>
            <button type="button" className="memory-btn" onClick={deleteDeck} disabled={!selectedDeckId}>
              Supprimer le deck
            </button>
          </div>
        </aside>

        <div className="memory-init__editor">
          {!draft && <p>Aucun deck selectionne.</p>}

          {draft && (
            <>
              <label className="memory-field">
                <span>Nom du deck</span>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(event) => updateDraft(new Deck(draft.id, event.target.value, draft.families))}
                />
              </label>

              <div className="memory-editor__families">
                <div className="memory-editor__families-header">
                  <h3>Familles</h3>
                  <button type="button" className="memory-btn" onClick={addFamily}>
                    Ajouter une famille
                  </button>
                </div>

                {draft.families.map((family) => (
                  <article key={family.id} className="memory-family-card">
                    <div className="memory-family-card__header">
                      <label className="memory-field">
                        <span>Nom famille</span>
                        <input
                          type="text"
                          value={family.name}
                          onChange={(event) => updateFamilyName(family.id, event.target.value)}
                        />
                      </label>
                      <button type="button" className="memory-btn" onClick={() => removeFamily(family.id)}>
                        Supprimer famille
                      </button>
                    </div>

                    <div className="memory-cards-grid">
                      {family.cards.map((card) => (
                        <div key={card.id} className="memory-card-editor">
                          <label className="memory-field">
                            <span>Type</span>
                            <select
                              value={card.kind}
                              onChange={(event) => {
                                const kind = event.target.value as CardKind
                                updateCard(family.id, card.id, (prev) => {
                                  const nextCard = makeEmptyCard(prev.id, kind)
                                  nextCard.name = prev.name
                                  return nextCard
                                })
                              }}
                            >
                              <option value="image">Image</option>
                              <option value="sound">Son</option>
                            </select>
                          </label>

                          <label className="memory-field">
                            <span>Nom</span>
                            <input
                              type="text"
                              value={card.name}
                              onChange={(event) => {
                                const name = event.target.value
                                updateCard(family.id, card.id, (prev) => {
                                  if (prev.kind === 'sound') {
                                    return new SoundCard(prev.id, name, prev.urlSound)
                                  }
                                  return new ImageCard(prev.id, name, prev.urlImage)
                                })
                              }}
                            />
                          </label>

                          {card.kind === 'sound' ? (
                            <label className="memory-field">
                              <span>URL audio</span>
                              <input
                                type="text"
                                value={card.urlSound}
                                onChange={(event) => {
                                  const urlSound = event.target.value
                                  updateCard(
                                    family.id,
                                    card.id,
                                    (prev) => new SoundCard(prev.id, prev.name, urlSound),
                                  )
                                }}
                              />
                            </label>
                          ) : (
                            <label className="memory-field">
                              <span>URL image</span>
                              <input
                                type="text"
                                value={card.urlImage}
                                onChange={(event) => {
                                  const urlImage = event.target.value
                                  updateCard(
                                    family.id,
                                    card.id,
                                    (prev) => new ImageCard(prev.id, prev.name, urlImage),
                                  )
                                }}
                              />
                            </label>
                          )}

                          <button type="button" className="memory-btn" onClick={() => removeCard(family.id, card.id)}>
                            Supprimer carte
                          </button>
                        </div>
                      ))}
                    </div>

                    <button type="button" className="memory-btn" onClick={() => addCard(family.id)}>
                      Ajouter une carte
                    </button>
                  </article>
                ))}
              </div>

              <div className="memory-init__errors" role="status" aria-live="polite">
                {!validation.valid && validation.errors.map((error) => <p key={error}>{error}</p>)}
              </div>

              <div className="memory-init__footer-actions">
                <button type="button" className="memory-btn" onClick={saveDeck} disabled={!validation.valid}>
                  Sauvegarder
                </button>
                <button type="button" className="memory-btn" onClick={startGame} disabled={!validation.valid}>
                  Jouer
                </button>
                <button type="button" className="memory-btn" onClick={onBackToMenu}>
                  Retour menu
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

