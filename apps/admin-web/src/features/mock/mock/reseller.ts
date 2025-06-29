import { fakerZH_CN as faker } from '@faker-js/faker';
import { CreateResellerDto, StockTxnOutboundType } from '@haivivi/pms-sdk-ts';
import { range } from 'lodash';

import { PAL_BU } from 'src/config';
import { pms } from 'src/services';

export const cookResellers = async (count = 30) => {
  const devicesResp = await pms.listDevices({ _limit: 1000 });

  const randomModels: CreateResellerDto[] = range(count).map(() => {
    return {
      name: faker.company.name() + faker.string.alpha(2),
      bu: PAL_BU,
      description: faker.lorem.lines(1),
    };
  });

  await Promise.all(
    randomModels.map(async (item) => {
      const reseller = await pms.createReseller({
        body: item,
      });
      const device = faker.helpers.arrayElement(devicesResp.data);
      await pms.outboundDevice({
        deviceIdOrSN: device.id,
        body: {
          outboundType: faker.helpers.arrayElement([StockTxnOutboundType.RETAIL, StockTxnOutboundType.WHOLESALE]),
          resellerId: reseller.data.id,
        },
      });
    })
  );
};
