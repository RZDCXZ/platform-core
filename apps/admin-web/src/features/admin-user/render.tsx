import { GetUserRequest, User } from '@haivivi/auth-sdk-ts';
import { type JSX } from 'react';

import { ApiState } from 'src/lib/react-api';

import { useUser } from './crud';

export const UserProvider: React.FC<{
  id: string;
  children: (state: ApiState<GetUserRequest, User>) => JSX.Element;
}> = ({ id, children }) => {
  const [state] = useUser(id);
  return <>{children(state)}</>;
};
