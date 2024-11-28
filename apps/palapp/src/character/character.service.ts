import {
  CharacterType,
  ListCharactersRequest,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { PalAppListCharacterQuery } from './dto/list-character.dto';
import { PalAppCharacter } from './entities/character.entity';

export type ListCharacterResult = {
  list: PalAppCharacter[];
  count: number;
};

@Injectable()
export class CharacterService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(query: PalAppListCharacterQuery): Promise<ListCharacterResult> {
    const { type, ...rest } = query;
    const res = await this.palClient.listCharacters({
      ...rest,
      type: CharacterType[type],
    } as ListCharactersRequest);
    const list = res.data.map((character) =>
      PalAppCharacter.transToInstance(character),
    );
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalAppCharacter> {
    const res = await this.palClient.getCharacter({
      characterId: id,
    });
    return PalAppCharacter.transToInstance(res.data);
  }
}
