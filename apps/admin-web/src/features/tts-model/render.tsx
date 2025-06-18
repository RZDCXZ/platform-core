import { GetTtsModelRequest, TtsModel } from '@haivivi/pal-sdk-ts';
import { type JSX } from 'react';

import { ApiState } from 'src/lib/react-api';

import { useTTSModel } from './crud';

export const TTSModelProvider: React.FC<{
  id: string;
  children: (state: ApiState<GetTtsModelRequest, TtsModel>) => JSX.Element;
}> = ({ id, children }) => {
  const [state] = useTTSModel(id);
  return <>{children(state)}</>;
};
