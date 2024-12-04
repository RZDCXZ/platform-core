const { BATCH_SIZE } = require('./lib/constants');
const { fetchUserScope } = require('./lib/fetch-user-scope');

module.exports = {
  async up(db) {
    // 使用游标遍历集合
    const cursor = db
      .collection('discountordertickets')
      .find({})
      .project({ customerId: 1 })
      .batchSize(BATCH_SIZE);
    let batch = []; // 存放待执行的 updateOne 数组
    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      try {
        const userScope = await fetchUserScope(doc.customerId);
        // 将更新操作直接加入 batch，使用 updateById
        batch.push({
          updateOne: {
            filter: { _id: doc._id }, // 使用 _id 进行更新
            update: { $set: { customerScope: userScope } },
          },
        });

        // 如果达到批量大小，执行批量更新
        if (batch.length === BATCH_SIZE) {
          try {
            await db.collection('discountordertickets').bulkWrite(batch);
            batch = []; // 只有在成功时才重置 batch
          } catch (error) {
            console.error(
              'Discount Order Tickets bulk update failed:',
              error.message,
            );
          }
        }
      } catch (error) {
        console.warn(
          `Skipping document with _id ${doc._id} due to error:`,
          error.message,
        );
      }
    }

    // 如果还有剩余的更新操作，执行最后的批量更新
    if (batch.length > 0) {
      try {
        await db.collection('discountordertickets').bulkWrite(batch);
      } catch (error) {
        console.error(
          'Discount Order Tickets bulk update failed:',
          error.message,
        );
      }
    }
  },
  async down(db) {
    // 将 userScope 字段移除
    try {
      await db
        .collection('discountordertickets')
        .updateMany(
          { customerScope: { $exists: true } },
          { $unset: { customerScope: '' } },
        );
    } catch (error) {
      console.error(
        'Failed to remove customerScope of Discount Order Tickets:',
        error.message,
      );
    }
  },
};
