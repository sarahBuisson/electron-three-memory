export type CardKind = 'image' | 'sound';

export interface BaseCard {
    id: number;
    name: string | undefined;
    kind: CardKind;
}

export class ImageCard implements BaseCard {
    id: number;
    name: string | undefined;
    kind: 'image';
    urlImage: string;

    constructor(id: number, name: string | undefined, urlImage: string) {
        this.id = id;
        this.name = name;
        this.kind = 'image';
        this.urlImage = urlImage;
    }
}

export class SoundCard implements BaseCard {
    id: number;
    name: string | undefined;
    kind: 'sound';
    urlSound: string;

    constructor(id: number, name: string | undefined, urlSound: string) {
        this.id = id;
        this.name = name;
        this.kind = 'sound';
        this.urlSound = urlSound;
    }
}

export type Card = ImageCard | SoundCard;

export function isImageCard(card: Card): card is ImageCard {
    return card.kind === 'image';
}

export function isSoundCard(card: Card): card is SoundCard {
    return card.kind === 'sound';
}

export class Family {
    id: number;
    name: string;
    cards: Card[];

    constructor(id: number, name: string, cards: Card[]) {
        this.id = id;
        this.name = name;
        this.cards = cards;
    }
}

export class Deck {
    id: number;
    name: string;
    families: Family[];

    constructor(id: number, name: string, families: Family[]) {
        this.id = id;
        this.name = name;
        this.families = families;
    }
}

export interface DeckValidationResult {
    valid: boolean;
    errors: string[];
}

let nextId = 1

export function quickImageCard(urlImage: string) {
    return new ImageCard(nextId++, '', urlImage)
}

export function quickSoundCard(urlSound: string) {
    return new SoundCard(nextId++, '', urlSound)
}

export function makeDefaultDecks(): Deck[] {
    return [
        new Deck(1, 'Deck Demo', [
            new Family(1, 'Cascade', [
                quickImageCard('https://loremflickr.com/300/300/cat'),
                quickSoundCard('https://actions.google.com/sounds/v1/animals/cat_purr_close.ogg'),
            ]),
            new Family(2, 'Instruments', [
                quickImageCard('https://loremflickr.com/300/300/guitar'),
                quickImageCard('https://loremflickr.com/300/300/violin'),
                quickSoundCard('https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg'),
            ]),
        ]),
        new Deck(1, 'Deck Demo', [
            new Family(1, 'Animaux', [
                quickImageCard('https://loremflickr.com/300/300/cat'),
                quickSoundCard('https://actions.google.com/sounds/v1/animals/cat_purr_close.ogg'),
            ]),
            new Family(2, 'Instruments', [
                quickImageCard('https://loremflickr.com/300/300/guitar'),
                quickImageCard('https://loremflickr.com/300/300/violin'),
                quickSoundCard('https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg'),
            ]),
        ]),
    ];
}

export function cloneDeck(deck: Deck): Deck {
    return new Deck(
        deck.id,
        deck.name,
        deck.families.map((family) =>
            new Family(
                family.id,
                family.name,
                family.cards.map((card) =>
                    card.kind === 'sound'
                        ? new SoundCard(card.id, card.name, card.urlSound)
                        : new ImageCard(card.id, card.name, card.urlImage),
                ),
            ),
        ),
    );
}

export function cloneDecks(decks: Deck[]): Deck[] {
    return decks.map((deck) => cloneDeck(deck));
}

export function validateDeck(deck: Deck): DeckValidationResult {
    const errors: string[] = [];

    if (!deck.name.trim()) {
        errors.push('Le nom du deck est requis.');
    }

    if (deck.families.length === 0) {
        errors.push('Au moins une famille est requise.');
    }

    deck.families.forEach((family, familyIndex) => {
        if (!family.name.trim()) {
            errors.push(`Famille ${familyIndex + 1}: le nom est requis.`);
        }

        if (family.cards.length === 0) {
            errors.push(`Famille ${familyIndex + 1}: au moins une carte est requise.`);
            return;
        }

        family.cards.forEach((card, cardIndex) => {


            if (card.kind === 'image' && !card.urlImage.trim()) {
                errors.push(`Famille ${familyIndex + 1}, carte ${cardIndex + 1}: l'URL image est requise.`);
            }

            if (card.kind === 'sound' && !card.urlSound.trim()) {
                errors.push(`Famille ${familyIndex + 1}, carte ${cardIndex + 1}: l'URL audio est requise.`);
            }
        });
    });

    return {valid: errors.length === 0, errors};
}
