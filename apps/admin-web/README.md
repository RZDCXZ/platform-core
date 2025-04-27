# HAIVIVI管理工作台

[![CI](https://github.com/haivivi/admin-web/actions/workflows/ci.yml/badge.svg)](https://github.com/haivivi/admin-web/actions/workflows/ci.yml)

HAIVIVI管理工作台

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Development

Install pnpm first.

Create a .env.local file under repo root path. Find available environments in `src/config/env` or `.env`.

由于 `@haivivi/auth-sdk-ts` 等将从 github package 安装， 所以需要做一些准备工作：

1. Join [haivivi/auth-sdk-ts](https://github.com/haivivi/auth-sdk-ts) [haivivi/pms-sdk-ts](https://github.com/haivivi/pms-sdk-ts) [haivivi/aiot-sdk-ts](https://github.com/haivivi/aiot-sdk-ts) [haivivi/pal-sdk-ts](https://github.com/haivivi/pal-sdk-ts) repo
2. [申请 Github Classic Token](https://docs.github.com/cn/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)，尽可能多的勾上权限
3. 然后有两个方式，任选其一:
   1. 使用步骤 2 申请到的 GITHUB_TOKEN，设置 GITHUB_TOKEN 环境变量到当前工程执行 shell
   2. `npm login --scope=@haivivi --registry=https://npm.pkg.github.com` 账号是 github 的邮箱，密码是第一步申请的 token

```shell
npm install -g pnpm
```

Start your trip.

```shell
# export GITHUB_TOKEN=xxxxxx
pnpm install

# start development
pnpm start
```

如果使用 vscode 文件右上角的 Run code 功能，还需要全局安装 `ts-node`

```sh
pnpm add -g ts-node
```

## 登录

- 用户名: admin
- 密码: Hai12345

更多信息请查看飞书频道

## Tech Stack

- [x] CRA + typescript
- [x] pnpm
- [x] eslint + prettier
- [x] husky + commitlint
- [x] craco + antd
- [x] [cssnano](https://www.cssnano.cn/docs/introduction/)
- [x] styled
- [x] Absolute path
- [x] docker
- [x] dotenv + dynamic_production_env
- [] cypress
- [x] github actions
- [x] react router + sidebar menu + Privilege
- [x] web socket
- [x] service + sdk
- [x] mock

### react-slice

经过几年的探索，最终整理出 react-slice，既有 redux 的优势，又极简。

对 useState 做了进一步包装，采用 `useSlice(reduceers, initState)`

- 易用，像 useState 一样
- 动态加载

```
const initState = {
  num: 0;
};

const reducers = {
  add: (state, payload = 1) => {
    state.num + payload;
  },
  sub: (state, payload = 1) => {
    state.num - payload;
  }
};

// in React
const [state, dispatch] = useSlice(reducers, initState)
state.num
dispatch.add(5)
dispatch.sub(9)
```

## Glance

```sh
├── packages                packages
├── build                   build output
├── docs                    project docs
├── public                  static assets
├── scripts                 utilities script for build, test etc
└── src
    ├── components          react components
    ├── config              config
    ├── features            business compopnents, like user selectors
    ├── hooks               reusable react hooks
    ├── lib                 cross-project reusable lib
    │   ├── lang            language level extensions
    │   │   ├── http
    │   │   └── time
    ├── containers          business containers with or without states
    ├── layouts             layouts
    ├── routes              define all routes constants
    ├── services            fetch/handle data, pure js
    └── sdk                 initialize, re-export API client, with some utilities
```

请务必将领域相关的一些公用代码放到 features 目录下

## Contribute

- 从 `36node-haivivi/admin-web` fork 到自己名下
- git clone
- 本地代码迁出一个 feat/bug 分支，git checkout -b feat/charge-record-list
- 开发
- 当上游有更新时
  - git fetch upstream main:main
  - 合并到本地 git rebase main, `feat/charge-record-list` 这个分支就包含了上游工程的最新代码
- 提交 pull request
  - gh pr create
  - 根据提示，最后一步 `continue on browser`
  - 目标选择 `36node-haivivi/admin-web` main 分支

详细的如何开发，参考[冒险者指南-Fork&PR](https://guide.adventurer.tech/use-fork-and-pr.html)

## 文件命名规则

文件名全部使用小写字母和连词线（all-lowercase-with-dashes）

参考[阮一峰老师的博文](https://www.ruanyifeng.com/blog/2017/02/filename-should-be-lowercase.html)

## ns

- ns 是 namespace 的缩写，代表命名空间。所有资源都从属于一个 命名空间

## async-validator

系统中的导入和编辑表单校验，都是用的 [async-validator](https://github.com/yiminghe/async-validator) 这个库
只需要在 columns 或者 form 中添加对应的 rules，通常情况下我们尽量避免做异步校验，如果确实有必要做异步校验，可以使用它的
asyncValidator 方法。

在 import 中，有时候我们需要校验某个字段是否是来自于字典数据，建议直接

```
const [{ result }] = useSomething();

## 然后将这个 result 作转换，放入 rules 中

const SomeList = result.map(..)

rules: [{ message: '请正确填写xx', type: 'enum', enum: SomeList }],
```

## 提交 PR 时可以携带环境变量

提交 PR 后，系统会自动部署到 pr 环境中，此时如果需要指定一个namespace，可以在pr body中添加如下写法

```
+env:DEPLOY=preview
```

上面的写法会将PR部署在这样的地址中：https://preview.uat.haivivi.com
