import { Character, GetCharacterRequest } from '@haivivi/pal-sdk-ts';
import { type JSX } from 'react';

import { ApiState } from 'src/lib/react-api';

import { useCharacter } from './crud';

export const CharacterProvider: React.FC<{
  id: string;
  children: (state: ApiState<GetCharacterRequest, Character>) => JSX.Element;
}> = ({ id, children }) => {
  const [state] = useCharacter(id);
  return <>{children(state)}</>;
};
