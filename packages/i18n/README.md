# @repo/i18n

基于 <https://lingui.dev/> 的 i18n 模块。

## 操作流程

1. 在项目中安装相关模块

```json
// apps/www-com/package.json

{
  "dependencies": {
    "@lingui/core": "4.8.0",
    "@lingui/macro": "4.8.0",
    "@lingui/react": "4.8.0",
    "@repo/i18n": "workspace:*"
  },
  "devDependencies": {
    "@lingui/loader": "4.8.0",
    "@lingui/swc-plugin": "4.0.8"
  }
}
```

2. 调整 Next.js 相关配置

```js
// apps/www-com/next.config.mjs

const nextConfig = {
  // ...
  experimental: {
    swcPlugins: [["@lingui/swc-plugin", {}]],
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.po$/,
      use: {
        loader: "@lingui/loader",
      },
    });

    return config;
  },
};
```

3. 在 Root Layout 中引入相关功能

```tsx
// apps/www-com/src/app/[lang]/(www)/layout.tsx

// 1. 导入相关功能
import { I18nProvider, switchLang } from "@repo/i18n";

// 2. 从 URL(/[lang]/page) 中获得 params.lang 参数，并切换语言
export async function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Promise<Metadata> {
  const { lang } = params;
  switchLang(lang);
  // ...
}

// 3. 引入 Provider
<html lang={lang}>
  <I18nProvider lang={lang}>{children}</I18nProvider>
</html>;
```

4. 使用 [@lingui/macro](https://lingui.dev/ref/macro) 中的方法处理原始词条（中文内容）

```tsx
// apps/www-com/src/app/[lang]/(www)/layout.tsx

import { t } from "@lingui/macro";

export async function generateMetadata() {
  return {
    title: t`Haivivi 跃然创新 - 官方网站`,
  };
}
```

5. 运行 `pnpm run i18n:extract` 提取词条
6. 将中文内容翻译为英文

```po
# packages/i18n/locales/en/messsages.po

#: apps/www-com/src/app/[lang]/(www)/layout.tsx:32
msgid "Haivivi 跃然创新 - 官方网站"
msgstr "Haivivi Offical"
```

> [!TIP]
>
> - 注意内容中的换行（`\n`）和插值。
> - 部分中文翻译内容也需要调整。
>
> 7. 运行 `pnpm run i18n:compile` 将翻译内容编译为 'messages.ts'
> 8. 启动项目，验证翻译内容
