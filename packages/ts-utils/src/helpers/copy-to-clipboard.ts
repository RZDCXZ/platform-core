import { copy } from '../copy';

/**
 * 复制到剪贴板
 * @param text - 要复制的文本
 */
export const copyToClipboard = (text: string): void => {
  copy(text);
};
