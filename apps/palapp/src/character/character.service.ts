import {
  getCharacter,
  listCharacters,
  ListCharactersData,
} from '@haivivi-platform/pal-sdk-ts';
import { Injectable } from '@nestjs/common';

import { PalAppListCharacterQuery } from './dto/list-character.dto';
import { PalAppCharacter } from './entities/character.entity';

export type ListCharacterResult = {
  list: PalAppCharacter[];
  count: number;
};

@Injectable()
export class CharacterService {
  async list(query: PalAppListCharacterQuery): Promise<ListCharacterResult> {
    const { type, ...rest } = query;
    const res = await listCharacters({
      query: {
        ...rest,
        type: type,
      },
    } as ListCharactersData);
    const list = res.data.map((character) =>
      PalAppCharacter.transToInstance(character),
    );
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
  }

  async get(id: string): Promise<PalAppCharacter> {
    const res = await getCharacter({
      path: {
        characterId: id,
      },
    });
    return PalAppCharacter.transToInstance(res.data);
  }
}
