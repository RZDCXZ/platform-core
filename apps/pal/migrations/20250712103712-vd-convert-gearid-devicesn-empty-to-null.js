module.exports = {
  async up(db) {
    const BATCH_SIZE = 1000;
    // 查找 gearId 或 deviceSn 为 "" 的文档
    const cursor = db
      .collection('virtualdevices')
      .find({
        $or: [{ gearId: "" }, { deviceSn: "" }],
      })
      .project({ gearId: 1, deviceSn: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      const update = {};
      if (doc.gearId === "") update.gearId = null;
      if (doc.deviceSn === "") update.deviceSn = null;
      if (Object.keys(update).length > 0) {
        batch.push({
          updateOne: {
            filter: { _id: doc._id },
            update: { $set: update },
          },
        });
      }
      if (batch.length === BATCH_SIZE) {
        try {
          await db.collection('virtualdevices').bulkWrite(batch);
          batch = [];
        } catch (error) {
          console.error('Virtual Devices bulk update failed:', error.message);
        }
      }
    }
    if (batch.length > 0) {
      try {
        await db.collection('virtualdevices').bulkWrite(batch);
      } catch (error) {
        console.error('Virtual Devices bulk update failed:', error.message);
      }
    }
  },

  async down(db) {
    // 回滚，将 null 恢复为 ""
    const BATCH_SIZE = 1000;
    const cursor = db
      .collection('virtualdevices')
      .find({
        $or: [{ gearId: null }, { deviceSn: null }],
      })
      .project({ gearId: 1, deviceSn: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    while (await cursor.hasNext()) {
      const doc = await cursor.next();
      const update = {};
      if (doc.gearId === null) update.gearId = "";
      if (doc.deviceSn === null) update.deviceSn = "";
      if (Object.keys(update).length > 0) {
        batch.push({
          updateOne: {
            filter: { _id: doc._id },
            update: { $set: update },
          },
        });
      }
      if (batch.length === BATCH_SIZE) {
        try {
          await db.collection('virtualdevices').bulkWrite(batch);
          batch = [];
        } catch (error) {
          console.error('Virtual Devices bulk update failed:', error.message);
        }
      }
    }
    if (batch.length > 0) {
      try {
        await db.collection('virtualdevices').bulkWrite(batch);
      } catch (error) {
        console.error('Virtual Devices bulk update failed:', error.message);
      }
    }
  }
};