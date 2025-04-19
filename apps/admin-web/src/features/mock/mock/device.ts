/* eslint-disable prettier/prettier */
import { fakerZH_CN as faker } from '@faker-js/faker';
import { DeviceGenRecordStatus, StockTxnOutboundType } from '@haivivi/pms-sdk-ts';

import { PAL_PROJECT_KEY } from 'src/config';
import { aiot, pms } from 'src/services';

// eslint-disable-next-line import/order
import { getEmployeeWithToken } from '..';


async function createMultipleDeviceGenRecords(count: number = 10) {
  const deviceMfrsResp = await pms.listDeviceMfrs({ _limit: 1000 });
  const deviceMfrs = deviceMfrsResp.data;

  const deviceSellersResp = await pms.listDeviceSellers({ _limit: 1000 });
  const deviceSellers = deviceSellersResp.data;

  const deviceSeriesResp = await pms.listDeviceSeries({ _limit: 1000 });
  const deviceSeries = deviceSeriesResp.data;

  // Function to create a single DeviceGenRecord
  async function createDeviceGenRecord() {
    const series = faker.helpers.arrayElement(deviceSeries);
    const createRecordResponse = await pms.createDeviceGenRecord({
      body: {
        seriesId: series.id,
        sellerId: faker.helpers.arrayElement(deviceSellers).id,
        mfrId: faker.helpers.arrayElement(deviceMfrs).id,
        mfrWeek: `${faker.number.int({ min: 2024, max: 2028 })}${faker.number.int({ min: 1, max: 52 })}`,
        sku: 'CHI-SMA-' + faker.string.alpha(3),
        quantity: faker.number.int({ min: 1, max: 10 }),
        guaranteeDays: faker.number.int({ min: 30, max: 365 }),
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

  // Create multiple records concurrently
  const recordPromises = [];
  for (let i = 0; i < count; i++) {
    recordPromises.push(createDeviceGenRecord());
  }

  // Wait for all records to be created and their statuses to be checked
  await Promise.all(recordPromises);
}

export const cookDevices = async (count: number = 30) => {
  await createMultipleDeviceGenRecords(15);

  const users = await getEmployeeWithToken();
  const deviceDevicesResp = await pms.listDevices({ _limit: 1000 });
  const tempDevices = deviceDevicesResp.data;
  await Promise.all(
    tempDevices.map(async (item) => {
      await aiot.createProjectGear({
        projectKeyOrId: PAL_PROJECT_KEY,
        body: {
          eid: item.eid,
          sn: item.sn,
        },
      });
      const user = faker.helpers.arrayElement(users);
      if (faker.datatype.boolean()) {
        pms.outboundDevice(
          {
            deviceIdOrSN: item.id,
            body: {
              outboundType: faker.helpers.arrayElement(Object.values(StockTxnOutboundType)),
            },
          },
          {
            headers: {
              'x-service-run-as': user.id,
            },
          }
        );
      } else {
        pms.inboundDevice(
          {
            deviceIdOrSN: item.id,
            body: {},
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
