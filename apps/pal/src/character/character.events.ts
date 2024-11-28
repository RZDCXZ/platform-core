import { Character } from './entities/character.entity';

export class CharacterCreatedEvent {
  constructor(public readonly data: Character) {}
}

export class CharacterUpdatedEvent {
  constructor(public readonly data: Character) {}
}

export class CharacterDeletedEvent {
  constructor(public readonly id: string) {}
}
