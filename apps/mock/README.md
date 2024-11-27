## Haivivi mock service

mock 服务

- 提供清理数据库的 API
- 提供 mock 数据脚本

## 提交 PR 时可以携带环境变量

提交 PR 后，系统会自动部署到 pr 环境中，此时如果需要指定一个namespace，可以在pr body中添加如下写法

```
+env:DEPLOY=preview
```

上面的写法会将PR部署在这样的地址中：https://preview.uat.haivivi.com
