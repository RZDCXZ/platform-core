# Haivivi core service Turborepo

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

### packages

- `@repo/eslint-config`：eslint 配置
- `@repo/jest-config`:jest 配置
- `@repo/shared-module`：共享的 NestJS 资源
- `@repo/typescript-config`:typescript 配置

## 开发

### 启动单个应用

```
pnpm dev --filter [package-name]
```

比如：

```
pnpm dev --filter @haivivi/aiot
```

