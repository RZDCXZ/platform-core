import type { Linter } from "eslint";

/**
 * 配置选项接口
 */
export interface BaseConfigOptions {
  /** TypeScript 项目路径，默认为 './tsconfig.json' */
  project?: string;
  /** 自定义规则覆盖 */
  customRules?: Linter.RulesRecord;
}

export interface NextConfigOptions extends BaseConfigOptions {
  /** 是否启用可访问性检查，默认为 true */
  enableA11y?: boolean;
  /** 是否启用导入顺序检查，默认为 true */
  enableImportOrder?: boolean;
}

export interface ReactConfigOptions extends BaseConfigOptions {
  /** 是否启用可访问性检查，默认为 true */
  enableA11y?: boolean;
  /** 是否启用导入顺序检查，默认为 true */
  enableImportOrder?: boolean;
}

export interface NestJSConfigOptions extends BaseConfigOptions {}

export interface LibraryConfigOptions extends BaseConfigOptions {}

/**
 * 配置类型枚举
 */
export declare const CONFIG_TYPES: {
  readonly NEXT: "next";
  readonly NESTJS: "nestjs";
  readonly REACT: "react";
  readonly LIBRARY: "library";
};

export type ConfigType = (typeof CONFIG_TYPES)[keyof typeof CONFIG_TYPES];

/**
 * 函数声明
 */
export declare function createNextConfig(
  options?: NextConfigOptions,
): Linter.FlatConfig[];
export declare function createNestJSConfig(
  options?: NestJSConfigOptions,
): Linter.FlatConfig[];
export declare function createReactConfig(
  options?: ReactConfigOptions,
): Linter.FlatConfig[];
export declare function createLibraryConfig(
  options?: LibraryConfigOptions,
): Linter.FlatConfig[];
export declare function getConfigByType(
  type: ConfigType,
  options?: BaseConfigOptions,
): Linter.FlatConfig[];

/**
 * 默认配置导出
 */
export declare const nextConfig: Linter.FlatConfig[];
export declare const nestjsConfig: Linter.FlatConfig[];
export declare const reactConfig: Linter.FlatConfig[];
export declare const libraryConfig: Linter.FlatConfig[];
