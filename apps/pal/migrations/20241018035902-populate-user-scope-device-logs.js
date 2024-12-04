const { BATCH_SIZE } = require('./lib/constants');
const { fetchDeviceSeries } = require('./lib/fetch-device-series');
const { fetchUserScope } = require('./lib/fetch-user-scope');

module.exports = {
  async up(db) {
    // 使用游标遍历集合
    const cursor = db
      .collection('devicelogs')
      .find({})
      .project({ userId: 1, gearIds: 1 })
      .batchSize(BATCH_SIZE);
    let batch = []; // 存放待执行的 updateOne 数组
    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      try {
        const userScope = await fetchUserScope(doc.userId);
        const deviceSeries = await fetchDeviceSeries(doc.gearIds);
        // 将更新操作直接加入 batch，使用 updateById
        batch.push({
          updateOne: {
            filter: { _id: doc._id }, // 使用 _id 进行更新
            update: { $set: { userScope, deviceSeries } },
          },
        });

        // 如果达到批量大小，执行批量更新
        if (batch.length === BATCH_SIZE) {
          try {
            await db.collection('devicelogs').bulkWrite(batch);
            batch = []; // 只有在成功时才重置 batch
          } catch (error) {
            console.error('Device Logs bulk update failed:', error.message);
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
        await db.collection('devicelogs').bulkWrite(batch);
      } catch (error) {
        console.error('Device Logs bulk update failed:', error.message);
      }
    }
  },
  async down(db) {
    // 将 userScope 字段移除
    try {
      await db
        .collection('devicelogs')
        .updateMany(
          { userScope: { $exists: true } },
          { $unset: { userScope: '' } },
        );
    } catch (error) {
      console.error(
        'Failed to remove userScope of Device Logs:',
        error.message,
      );
    }
  },
};
