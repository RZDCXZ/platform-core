"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

import { updatePersonalPassword } from "@/app/(admin)/personal/password/action";
import { updateUserProfile } from "@/app/(admin)/personal/profile/edit/action";
import {
  forgotPassword as forgotPasswordAction,
  loginWithEmail as loginAction,
  logout as logoutAction,
  refreshUserSession as refreshSessionAction,
  register as registerAction,
  resetPassword as resetPasswordAction,
  findPartnerByEmailDoamin,
} from "@/app/auth/action";
import { SESSION_TOKEN_THRESHOLD } from "@/constants";
import dayjs from "@/dayjs-config";
import type { SessionWithToken } from "@/features/auth";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { clearAuthCookie, updateAuthCookie } from "@/lib/cookie/auth";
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
  key?: string;
  token?: string;
  tokenExpireAt?: Date;
}

const useHook = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [state, setState] = useLocalStorage<IAuthState>(
    "__HAIVIVI_PORTAL_AUTH__",
    {},
  );
  const stateRef = useRef(state);
  const updateState = (changes: Partial<IAuthState>) => {
    setState({
      ...state,
      ...changes,
    });
  };

  const isLoggedIn = useCallback(() => {
    if (!state.user || !state.key || !state.token || !state.tokenExpireAt) {
      return false;
    }
    return dayjs().isBefore(state.tokenExpireAt);
  }, [state.key, state.token, state.tokenExpireAt, state.user]);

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
      key: session.key,
      token: session.token,
      tokenExpireAt: session.tokenExpireAt,
    });
    await updateAuthCookie(
      {
        token: session.token,
      },
      dayjs(session.tokenExpireAt).subtract(10, "minutes").toDate(),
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
      key: undefined,
      token: undefined,
      tokenExpireAt: undefined,
    });
    await clearAuthCookie();
    router.push(`${routes.pages.auth.login}?redirectTo=${pathName}`);
  };

  const logout = async () => {
    await logoutAction({
      key: state.key ?? "",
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
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    // 存在 sessionKey 自动登录
    if (state.key) {
      refreshSessionAction(state.key)
        .then(async (res) => {
          if (res.success && res.data) {
            await updateStateWithSession(res.data);
          } else {
            await clearLoginState();
          }
        })
        .catch(async () => {
          await clearLoginState();
        });
    } else {
      router.push(`${routes.pages.auth.login}?redirectTo=${pathName}`);
    }

    // 定期刷新 token
    const interval = setInterval(
      () => {
        const currentState = stateRef.current;
        // 已经有 session，并且 token 还有效
        if (
          currentState.token &&
          currentState.key &&
          dayjs(currentState.tokenExpireAt) <
            dayjs().add(SESSION_TOKEN_THRESHOLD, "minutes")
        ) {
          refreshSessionAction(currentState.key)
            .then(async (res) => {
              if (res.success && res.data) {
                await updateStateWithSession(res.data);
              } else {
                await clearLoginState();
              }
            })
            .catch(async () => {
              await clearLoginState();
            });
        }
      },
      2 * 60 * 1000,
    );

    return () => {
      clearInterval(interval);
    };
    //eslint-disable-next-line react-hooks/exhaustive-deps -- 这里不需要依赖任何变量，否则会造成死循环
  }, []);

  return {
    state,
    isLoggedIn,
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
