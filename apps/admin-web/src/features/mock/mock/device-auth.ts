import { fakerZH_CN as faker } from '@faker-js/faker';
import { min, range } from 'lodash';

import { pal, pms } from 'src/services';

import { getUsersWithToken } from '..';

export const cookDeviceAuth = async (count: number = 30) => {
  const users = await getUsersWithToken(true);

  const virtualDevicesResp = await pal.listVirtualDevices({
    _limit: 1000,
  });
  const devicesResp = await pms.listDevices({ _limit: 1000 });
  const minCount = min([virtualDevicesResp.data.length, devicesResp.data.length, count]);
  const virtualDevices = faker.helpers.arrayElements(virtualDevicesResp.data, minCount);
  const devices = faker.helpers.arrayElements(devicesResp.data, minCount);
  await Promise.all(
    range(minCount).map(async (number, index) => {
      const vd = virtualDevices[index];
      const device = devices[index];
      const user = users.find((item) => item.id === vd.uid);
      await pal.setupDeviceAuth(
        {
          body: {
            vid: vd.id,
            eid: device.eid,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      if (index % 2 === 0) {
        await pal.unbindDevice(
          {
            virtualDeviceId: vd.id,
          },
          {
            headers: {
              'x-service-run-as': user.id,
            },
          }
        );
      }
    })
  );
};
