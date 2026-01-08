# Haivivi platform core service Turborepo

欢迎加入 Haivivi core service 项目！本项目包含多个子项目，下面是如何安装、运行和管理它们的说明。

## 安装依赖

首先，确保你已经安装了 [pnpm](https://pnpm.io/)。然后，运行以下命令来安装所有项目的依赖：

```bash
pnpm install
```

## 项目结构

项目包含以下 apps 和 packages：

### apps

- `aiot`： aiot service
- `auth`： auth service
- `core`： 初始化[Nest.js](https://docs.nestjs.com/)项目
- `mock`： mock服务 提供mock数据脚本
- `pal`： pal service
- `palapp`： palapp service
- `pms`： pms service
- `www-web`： 国内官网
- `www-com`： 海外官网
- `admin-web`： 管理员运营后台
- `portal-web`： 合作伙伴运营后台

### packages

- `@repo/eslint-config`：eslint 配置
- `@repo/jest-config`:jest 配置
- `@repo/shared-module`：共享的 NestJS 资源
- `@repo/typescript-config`:typescript 配置
- `@repo/ts-utils`: 工具函数
- `@repo/ui`: UI 组件库

## Tailwind CSS 版本管理

本项目中维护了两个不同版本的 Tailwind CSS：

### 版本分布

| 应用         | Tailwind CSS 版本 | 配置方式                                   |
| ------------ | ----------------- | ------------------------------------------ |
| `www-web`    | v3.4.17           | 标准 v3 配置（@tailwind 指令）             |
| `www-com`    | v3.4.17           | 标准 v3 配置（@tailwind 指令）             |
| `portal-web` | v4.1.7            | v4 配置（@import "tailwindcss" + @config） |

### 版本隔离机制

pnpm 工作区自动为每个包维护独立的依赖树，确保：

- 每个包使用其 `package.json` 中指定的确切版本
- 依赖不会在包之间冲突
- 每个包的 `node_modules` 中只包含其需要的版本

### 验证版本

```bash
# 检查各应用的 Tailwind CSS 版本
pnpm list tailwindcss --filter=@haivivi/www-web
pnpm list tailwindcss --filter=@haivivi/www-com
pnpm list tailwindcss --filter=@haivivi/portal-web
```

### 配置差异

**v3 应用 (www-web, www-com)**：

- CSS: 使用 `@tailwind base/components/utilities` 指令
- 配置: 标准的 `tailwind.config.ts` 与 `theme.extend`
- PostCSS: `tailwindcss` + `autoprefixer`

**v4 应用 (portal-web 等)**：

- CSS: 使用 `@import "tailwindcss"` + `@config`
- 配置: v4 风格的配置文件
- PostCSS: `@tailwindcss/postcss`

## 开发

### 启动单个应用

```
pnpm dev --filter [package-name]
```

比如：

```
pnpm dev --filter @haivivi/aiot
```

## 本地后端环境启动与连接

1. 环境准备
   在 auth 项目的根目录下新建一个 .env 文件，并添加以下内容：

```
PRESET_ENABLED=true

```

2. 启动 Docker 容器
   根目录执行以下命令以启动调试所需的 Docker 容器：

```sh
docker-compose up -d
```

3. 启动后端服务
   如果某个服务依赖其他服务，请先启动被依赖的服务。

```sh
pal: PORT=9529 pnpm run dev
pms: PORT=9530 pnpm run dev
auth: PORT=9527 pnpm run dev
aiot: PORT=9528 pnpm run dev
portal: PORT=9531 pnpm run dev
push: PORT=9532 pnpm run dev
palapp: PORT=9534 pnpm run dev
```

每个服务启动成功后会输出 successfully 字样。

4. 前端 Mock 数据
   如果在前端mock数据时出现 NAMESPACE_NOT_FOUND 错误，请按照以下步骤操作：

   - 4.1 清空数据库

   - 4.2 调用初始化接口
     访问以下地址以调用 auth 服务中的 init 接口，初始化命名空间：
     http://localhost:9527/auth/v1/openapi?open_in_browser=true#/init/init
     完成上述步骤后，在前端重新加载 Mock 数据

## VS Code 设置说明

项目要求使用 `.vscode/settings.json` 统一 ESLint 行为，其他个性化设置请放在你的全局配置里（Command Palette → Preferences → Open Settings (JSON)）。

## 本地 build 生产包 (以 portal web 为例)

```sh
turbo prune @haivivi/portal-web
cd out/
pnpm install
pnpm build --filter=@haivivi/portal-web
cd apps/portal-web
pnpm start
```

## 文件上传 oss 配置
本系统支持自建的 MinIO 以及 火山云的 Tos, 由于 Tos 只能通过虚拟地址（也就是携带 bucket 名称的地址）来访问，而自建的 MinIO 是不需要的，这就造成代码中需要兼容两种配置方案，主要的区别点在于：
1. MinIo 的配置中 virtualHostedStyle 需要设置为 false
2. Tos 的配置中 virtualHostedStyle 需要设置为 true，同时需要设置 prefix 为 MinIo 里的 bucket
