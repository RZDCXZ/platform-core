const { aesDecrypt } = require('../dist/src/lib/crypt');
module.exports = {
  async up(db) {
    const users = db.collection('users');
    await users.updateMany(
      { phone: { $exists: true } },
      { $unset: { phone: '' } },
    );
  },

  async down(db) {
    const users = db.collection('users');
    const docs = await users
      .find({ phoneEncrypted: { $exists: true, $ne: null, $nin: [''] } })
      .toArray();

    for (const doc of docs) {
      const phone = aesDecrypt(doc.phoneEncrypted);
      await users.updateOne({ _id: doc._id }, { $set: { phone } });
    }
  },
};
