const { BATCH_SIZE } = require("./lib/constants");
const { randomDigits } = require("@repo/ts-utils/helpers");

module.exports = {
  async up(db) {
    const existDigitalIds = await db
      .collection("virtualdevices")
      .distinct("digitalId", { digitalId: { $exists: true } });
    const digitalIds = new Set(existDigitalIds);

    const cursor = db
      .collection("virtualdevices")
      .find({ digitalId: { $exists: false } })
      .project({ _id: 1 })
      .batchSize(BATCH_SIZE);

    let batch = []; // 存放待执行的 updateOne 数组

    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      let digitalId = randomDigits(8);
      while (digitalIds.has(digitalId)) {
        digitalId = randomDigits(8);
      }
      digitalIds.add(digitalId);
      try {
        batch.push({
          updateOne: {
            filter: { _id: doc._id }, // 使用 _id 进行更新
            update: { $set: { digitalId } },
          },
        });
        // 如果达到批量大小，执行批量更新
        if (batch.length === BATCH_SIZE) {
          try {
            await db.collection("virtualdevices").bulkWrite(batch);
            batch = []; // 只有在成功时才重置 batch
          } catch (error) {
            console.error("Virtual Devices bulk update failed:", error.message);
          }
        }
      } catch (error) {
        // 记录错误日志并继续处理剩余文档
        console.warn(
          `Skipping document with _id ${doc._id} due to error:`,
          error.message,
        );
      }
    }

    // 如果还有剩余的更新操作，执行最后的批量更新
    if (batch.length > 0) {
      try {
        await db.collection("virtualdevices").bulkWrite(batch);
      } catch (error) {
        console.error("Virtual Devices bulk update failed:", error.message);
      }
    }
  },

  async down(db) {
    try {
      // 先删掉唯一索引
      const indexes = await db.collection("virtualdevices").indexes();
      const digitalIdIndex = indexes.find(
        (idx) => JSON.stringify(idx.key) === JSON.stringify({ digitalId: 1 }),
      );
      if (digitalIdIndex) {
        await db.collection("virtualdevices").dropIndex(digitalIdIndex.name);
      }
      // 将 digitalId 字段移除
      await db
        .collection("virtualdevices")
        .updateMany({}, { $unset: { digitalId: "" } });
      console.log("Successfully removed digitalId field from all documents.");
    } catch (error) {
      console.error(
        "Failed to remove digitalId of Virtual Devices:",
        error.message,
      );
    }
  },
};
