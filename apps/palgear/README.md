# Haivivi palgear

[![CI](https://github.com/haivivi/palgear/actions/workflows/ci.yml/badge.svg)](https://github.com/haivivi/palgear/actions/workflows/ci.yml)

Haivivi palgear service

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Installation

```bash
pnpm install
```

## Running the app

请先启动 `docker-compose` 中的服务

```bash
$ docker-compose up -d
```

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
NODE_ENV=development p start
```

或者

```sh
pnpm build --filter='@haivivi/palgear'
cd apps/palgear
node ./bin/generate-openapi.js
```

生成 sdk

```sh
p gen:sdk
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

本系统在没有特殊说明的情况下，都是指毫秒时间戳

## References

- [使用 pnpm 的 patch 命令打补丁](https://www.cnblogs.com/wang--chao/p/16612248.html)
- [生成 jwt private 和 public key 的方法](https://docs.mia-platform.eu/docs/runtime_suite/client-credentials/jwt_keys)

## 提交 PR 时可以携带环境变量

提交 PR 后，系统会自动部署到 pr 环境中，此时如果需要指定一个 namespace，可以在 pr body 中添加如下写法

```
+env:DEPLOY=preview
```

PR 构建完成之后，会发布一个 tag，比如 `sha-8498935`。如果当前 PR 依赖其他 PR，可以将其他 PR 的 tag 添加进来，写法如下

```
+env:AUTH_TAG=sha-4549ce2
+env:PMS_TAG=sha-c02da5b
+env:AIOT_TAG=sha-bdbf4a9
```

上面的写法会将 PR 部署在这样的地址中：https://preview.uat.haivivi.com
