# @repo/eslint-config

Haivivi Platform Core 项目的共享 ESLint v9 Flat Config 配置包。

## 概述

这个包提供了针对不同项目类型的预配置 ESLint v9 Flat Config，支持：

- **Next.js 项目** - 完整的 React + Next.js + TypeScript 配置
- **NestJS 项目** - Node.js 后端服务配置
- **React 项目** - 纯 React 应用配置
- **库项目** - TypeScript 库项目配置

## 安装

在项目中确保已安装相关依赖：

```bash
pnpm add -D @repo/eslint-config eslint@^9.20.0 typescript-eslint@^8.37.0
```

## 使用方法

### 1. 简单使用 - 默认配置

```javascript
// eslint.config.mjs
import { nextConfig } from "@repo/eslint-config/next";

export default nextConfig;
```

### 2. 高级使用 - 自定义配置

```javascript
// eslint.config.mjs
import { createNextConfig } from "@repo/eslint-config/next";

export default createNextConfig({
  project: "./tsconfig.json",
  enableA11y: true,
  enableImportOrder: true,
  customRules: {
    // 你的自定义规则
    "no-console": "warn",
  },
});
```

### 3. 组合多个配置

```javascript
// eslint.config.mjs
import { createNextConfig } from "@repo/eslint-config/next";

export default createNextConfig({
  enableA11y: true,
}).concat([
  // 添加项目特定的配置
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          /* ... */
        },
      ],
    },
  },
]);
```

## 配置类型

### Next.js 配置

```javascript
import { createNextConfig, nextConfig } from "@repo/eslint-config/next";
// 或
import { getConfigByType, CONFIG_TYPES } from "@repo/eslint-config";

const config = getConfigByType(CONFIG_TYPES.NEXT, {
  project: "./tsconfig.json",
  enableA11y: true,
  enableImportOrder: true,
  customRules: {},
});
```

**包含的插件**：

- TypeScript ESLint
- React
- React Hooks
- Next.js
- Import (通过 FlatCompat)
- JSX A11y (可选)

### NestJS 配置

```javascript
import { createNestJSConfig, nestjsConfig } from "@repo/eslint-config/nestjs";
```

**包含的插件**：

- TypeScript ESLint
- Node.js 环境配置

### React 配置

```javascript
import { createReactConfig, reactConfig } from "@repo/eslint-config/react";
```

**包含的插件**：

- TypeScript ESLint
- React
- React Hooks
- Import (通过 FlatCompat)
- JSX A11y (可选)

### 库项目配置

```javascript
import {
  createLibraryConfig,
  libraryConfig,
} from "@repo/eslint-config/library";
```

**包含的插件**：

- TypeScript ESLint (更严格的规则)
- Node.js 环境配置

## 配置选项

### 通用选项

- `project` (string): TypeScript 项目路径，默认为 `'./tsconfig.json'`
- `customRules` (object): 自定义规则覆盖

### 内置规则优化

**未使用变量处理**：

- 自动忽略以 `_` 开头的参数：`(_unused) => {}`
- 自动忽略 catch 块中的 `error` 参数：`catch (error) {}`
- 自动忽略以 `_` 开头的 catch 参数：`catch (_error) {}`

**导入顺序自动格式化**：

- 按照 builtin → external → internal → relative → type 的顺序排列
- 内部模块（@/开头）自动归类为 internal 组
- 同组内按字母顺序排序
- 组之间自动添加空行分隔
- 支持 `--fix` 自动修复

**空行和格式优化**：

- 限制连续空行最多1行（`no-multiple-empty-lines`）
- 自动移除行尾空格（`no-trailing-spaces`）
- 确保文件末尾有换行符（`eol-last`）
- 支持 `--fix` 自动修复

### Next.js/React 特有选项

- `enableA11y` (boolean): 是否启用可访问性检查，默认为 `true`
- `enableImportOrder` (boolean): 是否启用导入顺序检查，默认为 `true`

## 迁移指南

### 从旧配置迁移

如果你的项目当前使用旧的 `.eslintrc` 格式：

1. **删除旧配置文件**：

   ```bash
   rm .eslintrc.js .eslintrc.json .eslintrc.yml
   ```

2. **创建新配置文件**：

   ```javascript
   // eslint.config.mjs
   import { createNextConfig } from "@repo/eslint-config/next";

   export default createNextConfig();
   ```

3. **更新 package.json**：
   ```json
   {
     "scripts": {
       "lint": "eslint ."
     }
   }
   ```

### 自定义规则迁移

旧的 `extends` 和 `rules` 现在可以通过参数传递：

```javascript
// 旧配置
module.exports = {
  extends: ["@repo/eslint-config/next"],
  rules: {
    "no-console": "warn",
    "custom-rule": "error",
  },
};

// 新配置
import { createNextConfig } from "@repo/eslint-config/next";

export default createNextConfig({
  customRules: {
    "no-console": "warn",
    "custom-rule": "error",
  },
});
```

## 故障排除

### 常见问题

1. **导入错误**：确保使用 `.mjs` 扩展名或在 `package.json` 中设置 `"type": "module"`

2. **插件兼容性**：某些插件可能不支持 ESLint v9，我们使用 `FlatCompat` 包装器来兼容

3. **规则冲突**：使用 `customRules` 选项覆盖默认规则

### 调试配置

```bash
# 检查配置是否正确加载
npx eslint --print-config eslint.config.mjs

# 测试特定文件
npx eslint --no-error-on-unmatched-pattern src/app/page.tsx
```

## 贡献

如需修改共享配置，请：

1. 修改对应的配置文件（`next.mjs`, `nestjs.mjs` 等）
2. 更新相关文档
3. 测试所有项目类型
4. 提交 PR
