import {
  DataType,
  IndexType,
  MetricType,
  MilvusClient,
} from "@zilliz/milvus2-sdk-node";

const COLLECTION_NAME = "Milvus_Test";

const createCollection = async (client: MilvusClient) => {
  const schema = [
    {
      name: "age",
      description: "id field",
      data_type: DataType.Int64,
      autoID: true,
      is_primary_key: true,
    },
    {
      name: "vector_01",
      description: "vector field",
      data_type: DataType.FloatVector,
      dim: 10,
    },
    {
      name: "name",
      description: "other field",
      data_type: DataType.VarChar,
      max_length: 256,
    },
  ];

  await client.createCollection({
    collection_name: COLLECTION_NAME,
    fields: schema,
    enable_dynamic_field: false,
  });
};

const createIndex = async (client: MilvusClient) => {
  const params = {
    collection_name: COLLECTION_NAME,
    field_name: "vector_01",
    index_name: "index_name",
    index_type: IndexType.IVF_FLAT,
    metric_type: MetricType.L2,
    params: { nlist: 10 },
  };

  await client.createIndex(params);
};

const insertVectors = async (client: MilvusClient) => {
  const vectorsData = Array.from({ length: 10 }).map((index) => ({
    vector_01: Array.from({ length: 10 }).map(() =>
      Math.floor(Math.random() * 10),
    ),
    name: `name_${index}`,
  }));

  const ret1 = await client.insert({
    collection_name: COLLECTION_NAME,
    fields_data: vectorsData,
  });

  console.log("insert result", ret1);

  const ret2 = await client.flush({
    collection_names: [COLLECTION_NAME],
  });

  console.log("flush result", ret2);
};

async function bootstrap() {
  try {
    // sdk 文档 https://milvus.io/api-reference/node/v2.2.x/About.md
    const milvusClient = new MilvusClient({ address: "localhost:19530" });

    // 创建 Collection
    await createCollection(milvusClient);

    // 创建 Index
    await createIndex(milvusClient);

    // 插入 data
    await insertVectors(milvusClient);

    milvusClient.closeConnection();
  } catch (error) {
    console.log("运行报错", error);
  }
}

bootstrap();
