module.exports = {
  async up(db) {
    const BATCH_SIZE = 1000;
    const collectionName = "websitecontents";

    console.log("Starting content status migration...");

    // 检查集合是否存在
    const collections = await db
      .listCollections({ name: collectionName })
      .toArray();
    if (collections.length === 0) {
      console.log(
        `Collection ${collectionName} does not exist, creating with default data...`,
      );
      return;
    }

    console.log(`Processing ${collectionName}...`);

    const cursor = db
      .collection(collectionName)
      .find({
        status: { $exists: false },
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
          update: { $set: { status: "PUBLISHED" } },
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
    const collectionName = "websitecontents";

    console.log("Starting content status rollback...");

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

    const cursor = db
      .collection(collectionName)
      .find({
        status: { $exists: true },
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
          update: { $unset: { status: 1 } },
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
          console.error(`Failed to rollback ${collectionName}:`, error.message);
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
      `Rollback completed successfully! Total processed: ${totalProcessed} documents`,
    );
  },
};
