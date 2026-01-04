import { useQuery } from "src/lib/react-api";
import { auth } from "src/services";

export const useMeInfo = () => {
  const [state, getMeInfo] = useQuery(auth.getMyInfo, {});

  return [state, getMeInfo] as const;
};
