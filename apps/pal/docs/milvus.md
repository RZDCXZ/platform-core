### milvus

#### 安装

可以使用 bitnami 或者官方 chart 进行安装

```
官方链接 https://artifacthub.io/packages/helm/milvus/milvus
bitnami链接 https://github.com/bitnami/charts/blob/main/bitnami/milvus/values.yaml
```

安装完毕后，使用`kubectl -n milvus port-forward service/milvus-proxy 19530:19530` 进行测试

GUI 下载地址 `https://github.com/zilliztech/attu/releases`

#### 功能

官方文档 `https://milvus.io/docs`
node 库开发文档 `https://milvus.io/api-reference/node/v2.3.x/About.md`

各组件介绍 `https://zhuanlan.zhihu.com/p/517553501`

包含 attu、data-coordinator、data-node、etcd、index-coordinator、index-node、kafka、minio、proxy、query-coordinator、query-node、root-coordinator

依赖开源组件 etcd、kafka、minio 构建分布式-强一致核心数据解决方案分别是：
etcd：元信息管理集群管理解决方案
kafka：实时数据管理解决方案
minio：分布式的持久化存储方案
