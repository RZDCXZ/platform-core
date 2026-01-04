import type { ActionState } from "./action";

export interface CallActionWithInterceptOptions {
  /** toast 实例 */
  toast: {
    error: (message: string) => void;
  };
  /** 是否在权限错误和404错误时自动刷新页面，默认 true */
  autoReload?: boolean;
}

/**
 * 调用 action 并拦截权限错误和404错误
 * 如果遇到 FORBIDDEN 或 NOT_FOUND 错误，会显示 toast 并刷新页面，返回 null
 * 其他情况直接返回 response，交给业务代码处理
 */
export async function callActionWithIntercept<T = unknown>(
  action: () => Promise<ActionState<T>>,
  options: CallActionWithInterceptOptions,
): Promise<ActionState<T> | null> {
  const { toast, autoReload = true } = options;

  const response = await action();

  // 拦截权限错误
  if (response.errorCode === "FORBIDDEN") {
    toast.error(response.message || "没有权限访问");
    if (autoReload) {
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
    return null;
  }

  // 拦截404错误
  if (response.errorCode === "NOT_FOUND") {
    toast.error(response.message || "资源不存在或已被删除");
    if (autoReload) {
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
    return null;
  }

  // 其他情况返回原始响应
  return response;
}
