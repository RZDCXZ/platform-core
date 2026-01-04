import { ListScopesRequest } from "@haivivi/auth-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { auth } from "src/services";

export const useScopesList = (req: ListScopesRequest = { _limit: 1000 }, options?) => {
  const [state, listScopes] = useQuery(auth.listScopes, req, options);
  return [state, listScopes] as const;
};
