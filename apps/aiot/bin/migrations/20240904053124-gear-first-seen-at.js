const { ObjectId } = require('mongodb');

module.exports = {
  async up(db, client) {
    const gear_collection = db.collection('gears');
    const agent_collection = db.collection('agents');

    const gears = await gear_collection
      .find({
        firstSeenAt: { $exists: false },
      })
      .toArray();

    for (const gear of gears) {
      const agent = await agent_collection.findOne({ gearId: gear._id.toString() });

      if (agent) {
        await gear_collection.updateOne(
          { _id: gear._id },
          { $set: { firstSeenAt: agent.createAt } }
        );
      }
    }
  },

  async down(db, client) {
    await db
      .collection('gears')
      .updateMany({ firstSeenAt: { $exists: true }, firstSeenIp: { $exists: false } }, { $unset: { firstSeenAt: '' } });
  },
};
