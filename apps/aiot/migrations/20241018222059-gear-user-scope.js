const { BATCH_SIZE } = require('./lib/constants');
const { fetchUserScope } = require('./lib/fetch-user-scope');

module.exports = {
  async up(db) {
    const gear_collection = db.collection('gears');
    const userScopeCache = {};

    const cursor = gear_collection
      .find({
        bindTo: { $ne: null },
        userScope: { $exists: false },
      })
      .project({ bindTo: 1 })
      .batchSize(BATCH_SIZE);

    let batch = [];
    let processedGears = 0;
    let skippedGears = 0;

    while (await cursor.hasNext()) {
      const gear = await cursor.next();

      if (gear.bindTo) {
        const userId = gear.bindTo;

        let scope;
        try {
          if (userScopeCache[userId]) {
            scope = userScopeCache[userId];
          } else {
            scope = await fetchUserScope(userId);
            if (scope) {
              userScopeCache[userId] = scope;
            }
          }
        } catch (error) {
          skippedGears++;
          console.error(`Failed to fetch scope for userId: ${userId}`, error);
          continue;
        }

        if (scope) {
          batch.push({
            updateOne: {
              filter: { _id: gear._id },
              update: { $set: { userScope: scope } },
            },
          });
        } else {
          skippedGears++;
          console.warn(
            `No scope found for userId: ${userId}, skipping gear ${gear._id}`,
          );
        }
      } else {
        skippedGears++;
        console.warn(
          `Skipping gear ${gear._id} as it is not bound to any user`,
        );
      }

      processedGears++;

      if (batch.length === BATCH_SIZE) {
        try {
          const bulkWriteResult = await gear_collection.bulkWrite(batch, {
            ordered: false,
          });
          console.log(
            `Successfully updated ${bulkWriteResult.modifiedCount} gears in this batch`,
          );
        } catch (error) {
          console.error('Failed to perform bulk write:', error.message);
        }
        batch = [];
      }
    }

    if (batch.length > 0) {
      try {
        const bulkWriteResult = await gear_collection.bulkWrite(batch, {
          ordered: false,
        });
        console.log(
          `Successfully updated ${bulkWriteResult.modifiedCount} gears in the final batch`,
        );
      } catch (error) {
        console.error('Failed to perform bulk write:', error.message);
      }
    }

    console.log(
      `Processing completed. Total processed gears: ${processedGears}, skipped gears: ${skippedGears}`,
    );
  },

  async down(db) {
    await db
      .collection('gears')
      .updateMany(
        { userScope: { $exists: true } },
        { $unset: { userScope: '' } },
      );
  },
};
