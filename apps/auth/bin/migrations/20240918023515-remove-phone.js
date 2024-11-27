const { aesDecrypt } = require('../../dist/lib/crypt');
module.exports = {
  async up(db, client) {
    const users = db.collection('users');
    await users.updateMany({ phone: { $exists: true } }, { $unset: { phone: '' } });
  },

  async down(db, client) {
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
