# @haivivi/www-com - 国际化 (i18n) 使用指南

基于 [Lingui](https://lingui.dev/) 的多语言国际化解决方案，支持中文（zh）和英文（en）。

## 目录结构

```
apps/www-com/
├── lingui.config.ts              # Lingui 配置文件
├── src/
│   ├── lib/
│   │   └── i18n/
│   │       ├── index.ts          # 导出文件
│   │       ├── provider.tsx      # 客户端 Lingui Provider
│   │       ├── server.ts         # 服务端 Lingui 实例管理
│   │       └── utils.ts          # 语言常量与工具
│   └── locales/
│       ├── zh/
│       │   ├── messages.po       # 中文翻译文件
│       │   └── messages.ts       # 编译后的中文翻译（自动生成）
│       └── en/
│           ├── messages.po       # 英文翻译文件
│           └── messages.ts       # 编译后的英文翻译（自动生成）
└── package.json
```

## 安装依赖

本项目已经配置好相关依赖，包括：

```json
{
  "dependencies": {
    "@lingui/core": "5.3.2",
    "@lingui/macro": "5.3.2",
    "@lingui/react": "5.3.2"
  },
  "devDependencies": {
    "@lingui/cli": "5.3.2",
    "@lingui/loader": "5.3.2",
    "@lingui/swc-plugin": "5.5.2"
  }
}
```

## 使用方法

### 1. 在 Root Layout 中设置 Provider

在 `src/app/[lang]/(www)/layout.tsx` 中：

```tsx
import { t } from "@lingui/macro";
import { initLingui, I18nProvider } from "src/lib/i18n";

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { i18n } = await initLingui(params.lang);

  return {
    title: t(i18n)`Haivivi 跃然创新 - 官方网站`,
    description: t(i18n)`Haivivi 跃然创新 - 官方网站`,
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { locale, messages } = await initLingui(lang);

  return (
    <html lang={locale}>
      <body>
        <I18nProvider initialLocale={locale} initialMessages={messages}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

### 2. 在组件中使用翻译

使用 `@lingui/macro` 中的 `t` 函数来标记需要翻译的文本：

```tsx
import { t } from "@lingui/macro";

export function MyComponent() {
  return (
    <div>
      <h1>{t`欢迎使用 Haivivi`}</h1>
      <p>{t`这是一个多语言网站`}</p>
    </div>
  );
}
```

## 翻译流程

### 1. 提取翻译词条

在项目根目录运行：

```bash
cd apps/www-com
pnpm run i18n:extract
```

这会扫描代码中的 `t` 标记，提取所有需要翻译的文本到 `.po` 文件中。

### 2. 翻译内容

编辑 `src/locales/[lang]/messages.po` 文件，添加对应的翻译：

```po
#: src/components/welcome.tsx:5
msgid "欢迎使用 Haivivi"
msgstr "Welcome to Haivivi"

#: src/components/welcome.tsx:6
msgid "这是一个多语言网站"
msgstr "This is a multilingual website"
```

### 3. 编译翻译文件

翻译完成后，运行：

```bash
cd apps/www-com
pnpm run i18n:compile
```

这会将 `.po` 文件编译成 `.ts` 文件，供应用程序使用。

## 开发工作流

1. **开发新功能**：在代码中使用 `t\`文本\`` 标记需要翻译的内容
2. **提取词条**：运行 `pnpm run i18n:extract`
3. **翻译内容**：编辑 `src/locales/[lang]/messages.po` 添加翻译文本
4. **编译翻译**：运行 `pnpm run i18n:compile`
5. **测试**：启动开发服务器，验证中英文切换功能

## 故障排除

### 翻译不生效

1. 确保已运行 `pnpm run i18n:compile`
2. 检查 `.po` 文件中的翻译是否正确
3. 确保 `initLingui` 与 `I18nProvider` 正确设置

### 构建错误

1. 确保所有翻译文件都已编译
2. 检查 `lingui.config.ts` 配置是否正确
3. 确保 Next.js 配置中包含 Lingui 相关设置

## 相关链接

- [Lingui 官方文档](https://lingui.dev/)
- [Lingui React Server Components 教程](https://lingui.dev/tutorials/react-rsc)
- [Lingui Macro 参考](https://lingui.dev/ref/macro)
