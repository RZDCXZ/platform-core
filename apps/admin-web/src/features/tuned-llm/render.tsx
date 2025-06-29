import { GetTunedLlmRequest, TunedLLM } from '@haivivi/pal-sdk-ts';
import { type JSX } from 'react';

import { ApiState } from 'src/lib/react-api';

import { useTunedLLM } from './crud';

export const TunedLLMProvider: React.FC<{
  id: string;
  children: (state: ApiState<GetTunedLlmRequest, TunedLLM>) => JSX.Element;
}> = ({ id, children }) => {
  const [state] = useTunedLLM(id);
  return <>{children(state)}</>;
};
