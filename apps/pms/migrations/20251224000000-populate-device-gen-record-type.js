module.exports = {
  async up(db) {
    const BATCH_SIZE = 1000;
    const collectionName = "devicegenrecords";

    console.log("Starting DeviceGenRecord type field population...");

    // 检查集合是否存在
    const collections = await db
      .listCollections({ name: collectionName })
      .toArray();
    if (collections.length === 0) {
      console.log(
        `Collection ${collectionName} does not exist, skipping migration...`,
      );
      return;
    }

    console.log(`Processing ${collectionName}...`);

    // 查找 type 字段不存在或为空的文档
    const cursor = db
      .collection(collectionName)
      .find({
        $or: [{ type: { $exists: false } }, { type: null }, { type: "" }],
      })
      .project({ _id: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    let totalProcessed = 0;

    while (await cursor.hasNext()) {
      const doc = await cursor.next();

      batch.push({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { type: "PRODUCTION" } },
        },
      });

      if (batch.length === BATCH_SIZE) {
        try {
          const result = await db.collection(collectionName).bulkWrite(batch);
          totalProcessed += result.modifiedCount;
          console.log(
            `  ${collectionName}: processed ${totalProcessed} documents so far...`,
          );
          batch = [];
        } catch (error) {
          console.error(`Failed to update ${collectionName}:`, error.message);
          throw error;
        }
      }
    }

    // 处理剩余的文档
    if (batch.length > 0) {
      try {
        const result = await db.collection(collectionName).bulkWrite(batch);
        totalProcessed += result.modifiedCount;
      } catch (error) {
        console.error(`Failed to update ${collectionName}:`, error.message);
        throw error;
      }
    }

    console.log(
      `Migration completed successfully! Total processed: ${totalProcessed} documents`,
    );
  },

  async down(db) {
    const BATCH_SIZE = 1000;
    const collectionName = "devicegenrecords";

    console.log("Starting DeviceGenRecord type field rollback...");

    // 检查集合是否存在
    const collections = await db
      .listCollections({ name: collectionName })
      .toArray();
    if (collections.length === 0) {
      console.log(
        `Collection ${collectionName} does not exist, skipping rollback...`,
      );
      return;
    }

    console.log(`Rolling back ${collectionName}...`);

    // 移除 type 字段为 PRODUCTION 的文档（假设这些是迁移添加的）
    const cursor = db
      .collection(collectionName)
      .find({
        type: "PRODUCTION",
      })
      .project({ _id: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    let totalProcessed = 0;

    while (await cursor.hasNext()) {
      const doc = await cursor.next();

      batch.push({
        updateOne: {
          filter: { _id: doc._id },
          update: { $unset: { type: 1 } },
        },
      });

      if (batch.length === BATCH_SIZE) {
        try {
          const result = await db.collection(collectionName).bulkWrite(batch);
          totalProcessed += result.modifiedCount;
          console.log(
            `  ${collectionName}: rolled back ${totalProcessed} documents so far...`,
          );
          batch = [];
        } catch (error) {
          console.error(
            `Failed to rollback ${collectionName}:`,
            error.message,
          );
          throw error;
        }
      }
    }

    // 处理剩余的文档
    if (batch.length > 0) {
      try {
        const result = await db.collection(collectionName).bulkWrite(batch);
        totalProcessed += result.modifiedCount;
      } catch (error) {
        console.error(`Failed to rollback ${collectionName}:`, error.message);
        throw error;
      }
    }

    console.log(
      `Rollback completed successfully! Total rolled back: ${totalProcessed} documents`,
    );
  },
};
