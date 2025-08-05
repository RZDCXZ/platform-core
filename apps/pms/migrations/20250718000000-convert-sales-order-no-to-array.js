module.exports = {
  async up(db) {
    const BATCH_SIZE = 1000;
    
    // 查找有salesOrderNo字段且为字符串的文档
    const cursor = db
      .collection('devices')
      .find({
        salesOrderNo: { $type: "string" }
      })
      .project({ salesOrderNo: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    let processedCount = 0;

    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      
    // 将字符串转换为数组，支持逗号分隔
    const salesOrderNoArray = typeof doc.salesOrderNo === "string"
      ? doc.salesOrderNo
          .split(",")
          .map(s => s.trim())
          .filter(Boolean)
      : [];
      
      batch.push({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { salesOrderNo: salesOrderNoArray } },
        },
      });

      if (batch.length === BATCH_SIZE) {
        try {
          const result = await db.collection('devices').bulkWrite(batch);
          processedCount += result.modifiedCount;
          console.log(`Processed ${processedCount} devices so far...`);
          batch = [];
        } catch (error) {
          console.error('Device salesOrderNo conversion failed:', error.message);
          throw error;
        }
      }
    }

    // 处理剩余的文档
    if (batch.length > 0) {
      try {
        const result = await db.collection('devices').bulkWrite(batch);
        processedCount += result.modifiedCount;
      } catch (error) {
        console.error('Device salesOrderNo conversion failed:', error.message);
        throw error;
      }
    }

    console.log(`Migration completed successfully! Converted ${processedCount} devices from string to array`);
  },

  async down(db) {
    const BATCH_SIZE = 1000;
    
    // 将数组转换回字符串（只取第一个元素）
    const cursor = db
      .collection('devices')
      .find({
        salesOrderNo: { $type: "array" }
      })
      .project({ salesOrderNo: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    let processedCount = 0;

    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      
    // 将数组转换为字符串（用逗号分隔，如果为空则删除字段）
    const salesOrderNoString =
      Array.isArray(doc.salesOrderNo) && doc.salesOrderNo.length > 0
        ? doc.salesOrderNo.join(",")
        : null;
      
      const update = salesOrderNoString 
        ? { $set: { salesOrderNo: salesOrderNoString } }
        : { $unset: { salesOrderNo: 1 } };

      batch.push({
        updateOne: {
          filter: { _id: doc._id },
          update: update,
        },
      });

      if (batch.length === BATCH_SIZE) {
        try {
          const result = await db.collection('devices').bulkWrite(batch);
          processedCount += result.modifiedCount;
          console.log(`Rolled back ${processedCount} devices so far...`);
          batch = [];
        } catch (error) {
          console.error('Device salesOrderNo rollback failed:', error.message);
          throw error;
        }
      }
    }

    if (batch.length > 0) {
      try {
        const result = await db.collection('devices').bulkWrite(batch);
        processedCount += result.modifiedCount;
      } catch (error) {
        console.error('Device salesOrderNo rollback failed:', error.message);
        throw error;
      }
    }

    console.log(`Rollback completed successfully! Processed ${processedCount} devices`);
  }
};