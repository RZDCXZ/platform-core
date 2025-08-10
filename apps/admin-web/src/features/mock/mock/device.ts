import { fakerZH_CN as faker } from '@faker-js/faker';
import { DeviceGenRecordStatus, StockTxnOutboundType } from '@haivivi/pms-sdk-ts';

import { PAL_PROJECT_KEY } from 'src/config';
import { listPartners } from 'src/features/partner';
import { createResourcePolicy, CreateResourcePolicyDto, listResourcePolicys } from 'src/features/resource-policy';
import { aiot, pms } from 'src/services';

async function createMultipleDeviceGenRecords(count: number = 10) {
  const deviceMfrsResp = await pms.listDeviceMfrs({ _limit: 1000 });
  const deviceMfrs = deviceMfrsResp.data;

  const deviceSellersResp = await pms.listDeviceSellers({ _limit: 1000 });
  const deviceSellers = deviceSellersResp.data;

  const deviceSeriesResp = await pms.listDeviceSeries({ _limit: 1000 });
  const deviceSeries = deviceSeriesResp.data;

  const partnerResp = await listPartners({ limit: 1000 });
  const partners = partnerResp.result;

  // Function to create a single DeviceGenRecord
  async function createDeviceGenRecord() {
    const series = faker.helpers.arrayElement(deviceSeries);
    const seller = faker.helpers.arrayElement(deviceSellers);
    const mfr = faker.helpers.arrayElement(deviceMfrs);
    const partner = faker.helpers.arrayElement(partners);

    if (
      (
        await listResourcePolicys({
          resourceType: 'DEVICE_SERIES',
          resource: series.id,
          scopes: ['PARTNER:' + partner.id],
          limit: 1,
        })
      ).result.length === 0
    ) {
      //创建资源策略
      await createResourcePolicy({
        scopeLevel: 'PARTNER',
        resourceType: 'DEVICE_SERIES',
        displayName: `合作伙伴${partner.id}的经销商${series.id}的访问策略`,
        title: faker.string.alphanumeric(10),
        scope: partner.id,
        resource: series.id,
        displayOrder: faker.number.int({ min: 1, max: 100 }),
      } as CreateResourcePolicyDto);
    }
    if (
      (
        await listResourcePolicys({
          resourceType: 'DEVICE_MFR',
          resource: mfr.id,
          scopes: ['PARTNER:' + partner.id],
          limit: 1,
        })
      ).result.length === 0
    ) {
      await createResourcePolicy({
        scopeLevel: 'PARTNER',
        resourceType: 'DEVICE_MFR',
        displayName: `合作伙伴${partner.id}的制造商${mfr.id}的访问策略`,
        title: faker.string.alphanumeric(10),
        scope: partner.id,
        resource: mfr.id,
        displayOrder: faker.number.int({ min: 1, max: 100 }),
      } as CreateResourcePolicyDto);
    }
    if (
      (
        await listResourcePolicys({
          resourceType: 'DEVICE_SELLER',
          resource: seller.id,
          scopes: ['PARTNER:' + partner.id],
          limit: 1,
        })
      ).result.length === 0
    ) {
      await createResourcePolicy({
        scopeLevel: 'PARTNER',
        resourceType: 'DEVICE_SELLER',
        displayName: `合作伙伴${partner.id}的销售渠道${seller.id}的访问策略`,
        title: faker.string.alphanumeric(10),
        scope: partner.id,
        resource: seller.id,
        displayOrder: faker.number.int({ min: 1, max: 100 }),
      } as CreateResourcePolicyDto);
    }

    const createRecordResponse = await pms.createDeviceGenRecord({
      body: {
        seriesId: series.id,
        sellerId: seller.id,
        mfrId: mfr.id,
        mfrWeek: `${faker.number.int({ min: 2024, max: 2028 })}${faker.number.int({ min: 1, max: 52 })}`,
        sku: faker.string.alphanumeric(10),
        quantity: faker.number.int({ min: 1, max: 10 }),
      },
    });
    const recordId = createRecordResponse.data.id;

    // Check the status of the created record
    let recordStatus = await pms.getDeviceGenRecord({ deviceGenRecordId: recordId });

    while (recordStatus.data.status !== DeviceGenRecordStatus.DONE) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      recordStatus = await pms.getDeviceGenRecord({ deviceGenRecordId: recordId });
    }

    return recordId; // Return the record ID or any other info you want to track
  }

  for (let i = 0; i < count; i++) {
    await createDeviceGenRecord();
  }
}

export const cookDevices = async (count: number = 30) => {
  await createMultipleDeviceGenRecords(5);

  const deviceDevicesResp = await pms.listDevices({ _limit: 1000 });
  const tempDevices = deviceDevicesResp.data;
  await Promise.all(
    tempDevices.map(async (item) => {
      await aiot.createProjectGear({
        projectSearchCriteria: `key:${PAL_PROJECT_KEY}`,
        body: {
          eid: item.eid,
          sn: item.sn,
        },
      });
      if (faker.datatype.boolean()) {
        pms.outboundDevice({
          deviceIdOrSN: item.id,
          body: {
            outboundType: faker.helpers.arrayElement(Object.values(StockTxnOutboundType)),
          },
        });
      } else {
        pms.inboundDevice({
          deviceIdOrSN: item.id,
          body: {},
        });
      }
    })
  );
};
