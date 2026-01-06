type ApiError = {
  status?: number;
  code?: string;
};

/**
 * 安全执行创建操作，忽略 409 DUPLICATE 错误
 */
export async function safeCreate<T>(
  createFn: () => Promise<T>,
): Promise<T | null> {
  try {
    return await createFn();
  } catch (error) {
    const apiError = error as ApiError;
    if (apiError.status === 409 || apiError.code === "DUPLICATE") {
      // 静默忽略重复数据
      return null;
    }
    throw error; // 其他错误继续抛出
  }
}
