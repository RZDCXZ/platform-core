"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { updatePersonalPassword } from "@/app/(admin)/personal/password/action";
import { updateUserProfile } from "@/app/(admin)/personal/profile/edit/action";
import Page403 from "@/app/403/page";
import {
  findPartnerByEmailDoamin,
  forgotPassword as forgotPasswordAction,
  loginWithEmail as loginAction,
  logout as logoutAction,
  register as registerAction,
  resetPassword as resetPasswordAction,
} from "@/app/auth/action";
import { Spin } from "@/components/loading/spin";
import dayjs from "@/dayjs-config";
import { getMyInfo, type SessionWithToken, type MyInfo } from "@/features/auth";
import type { ActionState } from "@/lib/action";
import {
  clearAuthCookie,
  getAuthCookie,
  updateAuthCookie,
} from "@/lib/cookie/auth";
import {
  getPermissionsByRoles,
  routes,
  findPermissionForPath,
} from "@/lib/route";
import type { IResponse, IResponseValidationError } from "@/types/actions";

// 定义用户信息接口
interface IUser {
  id?: string;
  email?: string;
  username?: string;
  avatar?: string;
  nickname?: string;
  scope?: string;
  permissions?: string[];
}

// 定义认证状态接口
interface IAuthState {
  user?: IUser;
}

// 定义认证上下文值接口
interface IAuthContext {
  state: IAuthState;
  login: (data: {
    email: string;
    password: string;
    scope: string;
  }) => Promise<ActionState<SessionWithToken>>;
  register: (data: {
    username: string;
    email: string;
    password: string;
  }) => Promise<IResponse<string, IResponseValidationError>>;
  updatePassword: (data: {
    oldPassword: string;
    newPassword: string;
  }) => Promise<ActionState<MyInfo>>;
  updateProfile: (data: {
    avatar: string;
    nickname: string;
  }) => Promise<ActionState<MyInfo>>;
  forgotPassword: (data: {
    email: string;
  }) => Promise<IResponse<string, IResponseValidationError>>;
  resetPassword: (data: {
    password: string;
    confirmPassword: string;
  }) => Promise<IResponse<string, IResponseValidationError>>;
  logout: () => Promise<boolean>;
  getLoginNsKeyByEmailDomain: (email: string) => Promise<string>;
}

// 创建认证上下文
const AuthContext = createContext<IAuthContext | null>(null);

// 定义 Provider 属性接口
interface AuthProviderProps {
  children: ReactNode;
}

// 认证上下文提供者组件
export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathName = usePathname();
  const [state, setState] = useState<IAuthState>({});

  // 访问控制相关状态
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // 用户权限
  const userPermissions = useMemo(
    () => state.user?.permissions || [],
    [state.user],
  );

  // 检查页面访问权限
  const hasAccess = useMemo(() => {
    // 如果正在加载用户信息，返回 true 避免显示 403 页面
    if (isAuthLoading) {
      return true;
    }

    // 判断页面权限
    const requiredPermissions = findPermissionForPath(pathName || "") || [];
    if (requiredPermissions.length === 0) {
      return true;
    }

    // 检查用户是否有权限
    return requiredPermissions.some((role) => userPermissions.includes(role));
  }, [pathName, userPermissions, isAuthLoading]);

  useEffect(() => {
    setIsMounted(true);

    // 直接在这里定义初始化逻辑，避免依赖问题
    const initAuth = async () => {
      try {
        const authCookie = await getAuthCookie();
        if (authCookie) {
          // 获取用户信息
          const userInfo = await getMyInfo();
          setState({
            user: {
              id: userInfo.id,
              email: userInfo.email,
              avatar: userInfo.avatar,
              nickname: userInfo.nickname,
              username: userInfo.username,
              scope: userInfo.ns,
              permissions: getPermissionsByRoles(userInfo.roles || []),
            },
          });
        }
      } catch (error) {
        console.error("Failed to initialize auth:", error);
        // 如果获取失败，清空状态并清除 cookie，然后跳转到登录页
        setState({ user: undefined });
        await clearAuthCookie();
        router.push(`${routes.pages.auth.login}?redirectTo=${pathName}`);
      } finally {
        // 无论成功还是失败，都标记加载完成
        setIsAuthLoading(false);
      }
    };

    initAuth();
  }, [pathName, router]);

  // 根据会话更新状态
  const updateStateWithSession = async (session: SessionWithToken) => {
    setState({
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

  // 登录函数
  const login = async (data: {
    email: string;
    password: string;
    scope: string;
  }) => {
    const response = await loginAction(data);
    if (response.success && response.data) {
      await updateStateWithSession(response.data);
      // 登录成功后，标记认证加载完成
      setIsAuthLoading(false);
    }
    return response;
  };

  // 根据邮箱域名获取登录命名空间键
  const getLoginNsKeyByEmailDomain = async (email: string): Promise<string> => {
    const domain = email.split("@")[1];
    const { data: partner } = await findPartnerByEmailDoamin(domain);
    return partner?.loginNsKey || "";
  };

  // 清除登录状态
  const clearLoginState = async () => {
    setState({
      user: undefined,
    });
    await clearAuthCookie();
    router.push(`${routes.pages.auth.login}?redirectTo=${pathName}`);
  };

  // 登出函数
  const logout = async () => {
    const cookie = await getAuthCookie();
    await logoutAction({
      key: cookie?.sessionKey ?? "",
    });
    await clearLoginState();
    // 登出后，重新开始认证加载状态
    setIsAuthLoading(true);
    return true;
  };

  // 更新密码函数
  const updatePassword = async (data: {
    oldPassword: string;
    newPassword: string;
  }): Promise<ActionState<MyInfo>> => {
    const response = await updatePersonalPassword({
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
    });
    // 由于 updatePersonalPassword 实际返回 ActionState<MyInfo>，我们需要进行类型断言
    return response as ActionState<MyInfo>;
  };

  // 更新用户资料函数
  const updateProfile = async (data: {
    avatar: string;
    nickname: string;
  }): Promise<ActionState<MyInfo>> => {
    const response = await updateUserProfile({
      avatar: data.avatar,
      nickname: data.nickname,
    });
    if (response.success && response.data) {
      const updatedUser = response.data;
      setState((prevState) => ({
        user: {
          ...prevState.user,
          avatar: updatedUser.avatar,
          nickname: updatedUser.nickname,
        },
      }));
    }
    return response;
  };

  // 注册函数
  const register = async (data: {
    username: string;
    email: string;
    password: string;
  }) => registerAction(data);

  // 忘记密码函数
  const forgotPassword = async (data: { email: string }) =>
    forgotPasswordAction(data);

  // 重置密码函数
  const resetPassword = async (data: {
    password: string;
    confirmPassword: string;
  }) => resetPasswordAction(data);

  // 上下文值
  const contextValue: IAuthContext = {
    state,
    login,
    register,
    updatePassword,
    updateProfile,
    forgotPassword,
    resetPassword,
    logout,
    getLoginNsKeyByEmailDomain,
  };

  // 渲染带有访问控制的内容
  const renderWithAccessControl = () => {
    // 如果组件还没有挂载或者正在加载认证信息，返回加载动画
    if (!isMounted || isAuthLoading) {
      return (
        <div className="flex h-screen w-screen items-center justify-center">
          <Spin spinning={true} tip="正在加载..." />
        </div>
      );
    }

    // 如果没有权限，渲染403页面
    if (!hasAccess) {
      return <Page403 />;
    }

    // 有权限时渲染子组件
    return <>{children}</>;
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {renderWithAccessControl()}
    </AuthContext.Provider>
  );
}

// 自定义 Hook 用于使用认证上下文
export function useAuth(): IAuthContext {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth 必须在 AuthProvider 组件内部使用");
  }

  return context;
}

// 向后兼容的导出
export const AuthContextProvider = AuthProvider;
export const useAuthContext = useAuth;
