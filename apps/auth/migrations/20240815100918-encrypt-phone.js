const { aesEncrypt } = require('../dist/src/lib/crypt');

module.exports = {
  async up(db) {
    const users = db.collection('users');

    // 获取所有具有 phone 字段的文档
    const docs = await users
      .find({ phone: { $exists: true, $ne: null, $nin: [''] } })
      .toArray();

    for (const doc of docs) {
      const encryptedPhone = aesEncrypt(doc.phone);

      // 更新每个文档
      await users.updateOne(
        { _id: doc._id },
        { $set: { phoneEncrypted: encryptedPhone } },
      );
    }
  },

  async down(db) {
    const users = db.collection('users');

    // 删除所有文档中的 phoneEncrypted 字段
    await users.updateMany(
      { phoneEncrypted: { $exists: true } },
      { $unset: { phoneEncrypted: '' } },
    );
  },
};
