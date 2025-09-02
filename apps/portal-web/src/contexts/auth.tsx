"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { updatePersonalPassword } from "@/app/(admin)/personal/password/action";
import { updateUserProfile } from "@/app/(admin)/personal/profile/edit/action";
import {
  findPartnerByEmailDoamin,
  forgotPassword as forgotPasswordAction,
  loginWithEmail as loginAction,
  logout as logoutAction,
  register as registerAction,
  resetPassword as resetPasswordAction,
} from "@/app/auth/action";
import dayjs from "@/dayjs-config";
import type { SessionWithToken } from "@/features/auth";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  clearAuthCookie,
  getAuthCookie,
  updateAuthCookie,
} from "@/lib/cookie/auth";
import { getPermissionsByRoles, routes } from "@/lib/route";

interface IAuthState {
  user?: {
    id?: string;
    email?: string;
    username?: string;
    avatar?: string;
    nickname?: string;
    scope?: string;
    permissions?: string[];
  };
}

const useHook = ({session}: { session: SessionWithToken | null }) => {
  const router = useRouter();
  const pathName = usePathname();
  const [state, setState] = useLocalStorage<IAuthState>(
    "__HAIVIVI_PORTAL_AUTH__",
    {},
  );

  const updateState = (changes: Partial<IAuthState>) => {
    setState({
      ...state,
      ...changes,
    });
  };

  // const isLoggedIn = useCallback(async (): Promise<boolean> => {
  //   if (!state.user) {
  //     return false;
  //   }
  //   const cookie = await getAuthCookie();
  //   if (!cookie) {
  //     return false;
  //   }
  //   return true;
  // }, [state.user]);

  const updateStateWithSession = async (session: SessionWithToken) => {
    updateState({
      user: {
        id: session.user.id,
        email: session.user.email,
        avatar: session.user.avatar,
        nickname: session.user.nickname,
        username: session.user.username,
        scope: session.user.scope,
        permissions: getPermissionsByRoles(session.user.roles || []),
      },
    });
    await updateAuthCookie(
      {
        token: session.token,
        sessionKey: session.key,
        tokenExpireAt: session.tokenExpireAt,
      },
      dayjs(session.expireAt).toDate(),
    );
  };

  const login = async (data: {
    email: string;
    password: string;
    scope: string;
  }) => {
    const response = await loginAction(data);
    if (response.success && response.data) {
      await updateStateWithSession(response.data);
    }
    return response;
  };

  const getLoginNsKeyByEmailDomain = async (email: string): Promise<string> => {
    const domain = email.split("@")[1];
    const { data: partner } = await findPartnerByEmailDoamin(domain);
    return partner?.loginNsKey || "";
  };

  const clearLoginState = async () => {
    updateState({
      user: undefined,
    });
    await clearAuthCookie();
    router.push(`${routes.pages.auth.login}?redirectTo=${pathName}`);
  };

  const logout = async () => {
    const cookie = await getAuthCookie();
    await logoutAction({
      key: cookie?.sessionKey ?? "",
    });
    await clearLoginState();
    return true;
  };

  const updatePassword = async (data: {
    oldPassword: string;
    newPassword: string;
  }) => {
    const response = await updatePersonalPassword({
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
    });
    return response;
  };

  const updateProfile = async (data: { avatar: string; nickname: string }) => {
    const response = await updateUserProfile({
      avatar: data.avatar,
      nickname: data.nickname,
    });
    if (response.success && response.data) {
      updateState({
        user: {
          ...state.user,
          avatar: response.data.avatar,
          nickname: response.data.nickname,
        },
      });
    }
    return response;
  };

  const register = async (data: {
    username: string;
    email: string;
    password: string;
  }) => registerAction(data);

  const forgotPassword = async (data: { email: string }) =>
    forgotPasswordAction(data);

  const resetPassword = async (data: {
    password: string;
    confirmPassword: string;
  }) => resetPasswordAction(data);

  useEffect(() => {
    if (session) {
      updateStateWithSession(session);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 这里只需要执行一次，不需要依赖 session
  }, []);

  return {
    state,
    // isLoggedIn,
    login,
    register,
    updatePassword,
    updateProfile,
    forgotPassword,
    resetPassword,
    logout,
    getLoginNsKeyByEmailDomain,
  };
};

const [useAuthContext, AuthContextProvider] = createHookedContext(useHook);

export { AuthContextProvider, useAuthContext };
