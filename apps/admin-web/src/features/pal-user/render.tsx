import { GetUserRequest, PalUser } from '@haivivi/pal-sdk-ts';
import { type JSX } from 'react';

import { ApiState } from 'src/lib/react-api';

import { useUser } from './crud';

export const UserProvider: React.FC<{
  id: string;
  children: (state: ApiState<GetUserRequest, PalUser>) => JSX.Element;
}> = ({ id, children }) => {
  const [state] = useUser(id);
  return <>{children(state)}</>;
};
