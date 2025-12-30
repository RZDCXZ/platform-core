# Haivivi palapp

[![CI](https://github.com/haivivi/palapp/actions/workflows/ci.yml/badge.svg)](https://github.com/haivivi/palapp/actions/workflows/ci.yml)

Haivivi palapp 相关服务

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Installation

```bash
pnpm install
```

## Running the app

需要先启动 `docker-compose`

```bash
# development
$ pnpm start


# debug mode
$ pnpm start:debug

# production mode
$ pnpm start:prod

# build dist
$ pnpm build
```

## Test

```bash
# unit tests
$ pnpm test

# e2e tests
$ pnpm test:e2e

# test coverage
$ pnpm test:cov
```

## env

根目录下创建如下文件

- `.env`

放入自定义的环境变量

```shell
PORT=9527
MQTT_URL=mqtt://localhost:1883
```

## Token for development

生成秘钥对的方法:

```
## 私钥
ssh-keygen -t rsa -b 2048 -m PEM -f private.key

## 公钥
ssh-keygen -f private.key -e -m PKCS8 > public.key
```

## 如何发布一个临时的 sdk 包

生成 openapi.json

```sh
## 启动一下工程就会自动生成 openapi.json 文件
NODE_ENV=development pnpm start
```

或者

```sh
pnpm build --filter='@haivivi/palapp'
cd apps/palapp
node ./bin/generate-openapi.js
```

生成 sdk

```sh
pnpm gen:sdk
```

发布 sdk

```sh
## 进入 sdk 文件夹
cd sdk

## 安装依赖
pnpm install

## 编译
pnpm build

## 发布 一个 prerelease
npm version prerelease
npm publish
```

## 关于时间戳

本系统在没有特殊说明的情况下，都是指 毫秒时间戳

## References

- [使用 pnpm 的 patch 命令打补丁](https://www.cnblogs.com/wang--chao/p/16612248.html)
- [生成 jwt private 和 public key 的方法](https://docs.mia-platform.eu/docs/runtime_suite/client-credentials/jwt_keys)
