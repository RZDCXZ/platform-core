/**
 * ESLint v9 Flat Config 共享配置包
 * 为 Haivivi Platform Core 项目提供统一的 ESLint 配置
 */

export { createNextConfig, default as nextConfig } from './next.mjs';
export { createNestJSConfig, default as nestjsConfig } from './nestjs.mjs';
export { createReactConfig, default as reactConfig } from './react.mjs';
export { createLibraryConfig, default as libraryConfig } from './library.mjs';

/**
 * 配置类型映射
 */
export const CONFIG_TYPES = {
  NEXT: 'next',
  NESTJS: 'nestjs',
  REACT: 'react',
  LIBRARY: 'library',
};

/**
 * 根据项目类型获取配置
 * @param {string} type - 项目类型
 * @param {Object} options - 配置选项
 * @returns {Array} ESLint Flat Config 数组
 */
export function getConfigByType(type, options = {}) {
  switch (type) {
    case CONFIG_TYPES.NEXT:
      return createNextConfig(options);
    case CONFIG_TYPES.NESTJS:
      return createNestJSConfig(options);
    case CONFIG_TYPES.REACT:
      return createReactConfig(options);
    case CONFIG_TYPES.LIBRARY:
      return createLibraryConfig(options);
    default:
      throw new Error(`Unknown config type: ${type}`);
  }
}
