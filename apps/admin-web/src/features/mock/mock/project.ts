import { fakerZH_CN as faker } from '@faker-js/faker';
import { max, range } from 'lodash';

import { aiot, pms } from 'src/services';

import { getUsersWithToken } from '..';

export const cookProjects = async (count: number = 11) => {
  const users = await getUsersWithToken();
  const devicesResp = await pms.listDevices({ _limit: 1000 });
  const devices = devicesResp.data;

  await Promise.all(
    range(count).map(async () => {
      const user = faker.helpers.arrayElement(users);
      const res = await aiot.createProject(
        {
          body: {
            name: faker.commerce.productName(),
            key: faker.string.uuid(),
            desc: faker.lorem.sentence(),
            collaborators: faker.helpers
              .arrayElements(
                users.filter((u) => u.id !== user.id),
                { min: 0, max: 3 }
              )
              .map((user) => user.id),
          },
        },
        {
          headers: {
            'x-service-run-as': user.id,
          },
        }
      );

      const project = res.data;

      const ds = faker.helpers.arrayElements(devices, {
        min: 2,
        max: max([devices.length, 11]),
      });

      for (let i = 0; i < ds.length; i++) {
        const device = ds[i];
        const gearResp = await aiot.createProjectGear({
          projectKeyOrId: project.key,
          body: {
            eid: device.eid,
            sn: device.sn,
          },
        });

        const gear = gearResp.data;
        await aiot.registerProjectAgent({
          projectKeyOrId: project.key,
          body: {
            gearId: gear.id,
          },
        });
      }
    })
  );
};
