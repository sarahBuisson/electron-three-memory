# Memory Module

This module provides a two-step Memory flow:

1. `MemoryInitScreen.tsx`: select/create/edit decks and save changes.
2. `MemoryPlayScreen.tsx`: play a memory game using the selected deck.

## Data model

Decks use the shared gameplay model in:

- `src/components/gameplay/models/models.tsx`

Supported card types:

- `image`: displays an image when flipped
- `sound`: plays audio on each flip

## Validation rules

A deck can be saved and played only if:

- deck name is not empty
- at least one family exists
- each family has a non-empty name
- each family has at least one card
- each card has a non-empty name
- media URL is non-empty (`urlImage` for image cards, `urlSound` for sound cards)

## Quick test

From project root:

```powershell
npm run build
```

Then run your normal dev flow and go to:

- `Title -> Menu -> New Game -> Init -> Play`

