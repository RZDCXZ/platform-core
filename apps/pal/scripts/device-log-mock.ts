import { fakerZH_CN as faker } from '@faker-js/faker';
import commander from 'commander';
import dayjs from 'dayjs';
import { connect, model } from 'mongoose';

import {
  DeviceLog,
  DeviceLogDocument,
  DeviceLogSchema,
  DeviceLogSource,
  DeviceLogType,
} from '../src/device-log';
import { CreateDeviceLogDto } from '../src/device-log/dto/create-device-log.dto';
import { PresetPrompt, PresetPromptDocument, PresetPromptSchema } from '../src/preset-prompt';
import { VirtualDevice, VirtualDeviceDocument, VirtualDeviceSchema } from '../src/virtual-device';

const NUMS = 5000;

// MongoDB 连接信息
const MONGODB_URI = 'mongodb://root:xxxx@localhost:27017/haivivi?authSource=admin';

const deviceLogModel = model<DeviceLogDocument>(DeviceLog.name, DeviceLogSchema);
const virtualDeviceModel = model<VirtualDeviceDocument>(VirtualDevice.name, VirtualDeviceSchema);
model<PresetPromptDocument>(PresetPrompt.name, PresetPromptSchema);

// 执行数据插入操作
async function main(total = 5000000, mongoUri = MONGODB_URI) {
  try {
    const connection = await connect(mongoUri); // 连接 MongoDB

    const devices = (await virtualDeviceModel.find({})) as unknown as (VirtualDeviceDocument & {
      id: string;
      gearId: string;
      uid: string;
    })[];
    const vds = devices.filter((item) => item.gearId);

    let count = 0;
    const start = dayjs();

    while (count < total) {
      const insertNums = Math.min(NUMS, total - count);

      const insertDatas = new Array(insertNums).fill(0).map(() => {
        const random = Math.random();
        const moderationRandom = Math.random();
        const vd = faker.helpers.arrayElement(vds);

        const data: CreateDeviceLogDto & { moderation?: any } = {
          source: DeviceLogSource.AIOT,
          type: DeviceLogType.AIOT_INPUT_MESSAGE,
          userId: vd.uid,
          userIds: [vd.uid],
          virtualDeviceIds: [vd.id],
          gearIds: [vd.gearId],
        };

        if (random <= 0.25) {
          data.payload = JSON.stringify({
            messageId: faker.string.uuid(),
            text: faker.lorem.sentence(10),
            audioUrl: 'https://point-mall-1258660368.cos.ap-shanghai.myqcloud.com/test.mp3',
            emotion: 'HAPPY',
            deviceVersion: 'ztron/1/374',
            agentVersion: 'com.haivivi.pal.agent/347',
            gearId: vd.gearId,
            virtualDeviceId: vd.id,
          });
        } else if (random <= 0.5) {
          data.type = DeviceLogType.AITO_OUTPUT_MESSAGE;
          data.payload = JSON.stringify({
            messageId: faker.string.uuid(),
            text: faker.lorem.sentence(10),
            audioUrl: 'https://point-mall-1258660368.cos.ap-shanghai.myqcloud.com/test.mp3',
            emotion: 'HAPPY',
            responseToMessageId: faker.string.uuid(),
            agentVersion: 'com.haivivi.pal.agent/347',
            gearId: vd.gearId,
            virtualDeviceId: vd.id,
            virtualDeviceSnapshot: vd,
          });
        } else if (random <= 0.75) {
          data.type = DeviceLogType.AITO_INPUT_COMMAND;
          data.payload = JSON.stringify({
            gearId: vd.gearId,
            virtualDeviceId: vd.id,
            text: faker.lorem.sentence(10),
            deviceVersion: 'ztron/1/374',
            agentVersion: 'com.haivivi.pal.agent/347',
          });
        } else {
          data.type = DeviceLogType.AITO_OUTPUT_COMMAND;
          data.payload = JSON.stringify({
            gearId: vd.gearId,
            virtualDeviceId: vd.id,
            text: faker.lorem.sentence(10),
            responseToMessageId: faker.string.uuid(),
            agentVersion: 'com.haivivi.pal.agent/347',
          });
        }

        if (moderationRandom <= 0.3) {
          data.moderation = { flagged: true };
        } else if (moderationRandom <= 0.6) {
          data.moderation = { flagged: false };
        }

        return data;
      });

      await deviceLogModel.insertMany(insertDatas);

      count += insertNums;
      console.log(`已插入 ${count} 条数据，耗时：${dayjs().diff(start, 'second')} 秒`);
    }

    await connection.disconnect(); // 断开 MongoDB 连接

    console.log(`共插入 ${count} 条数据，耗时：${dayjs().diff(start, 'second')} 秒`);
  } catch (error) {
    console.error('插入数据时出错：', error);
  }
}

const program = new commander.Command();
program
  .name('device-log-mock')
  .option('-n, --total <path>', 'mock quantity')
  .option('-u, --mongoUri <path>', 'mock mongodb uri')
  .action((options) => {
    main(options.total, options.mongoUri).catch((err) => {
      console.error(err);
      process.exit(1);
    });
  });

program.parse(process.argv);
