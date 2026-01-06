import { fakerZH_CN as faker } from "@faker-js/faker";

import { createProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import {
  getDeviceGenRecord,
  inboundDevice,
  listDeviceMfrs,
  listDevices,
  listDeviceSellers,
  listDeviceSeries,
  outboundDevice,
  createDeviceGenRecord as pmsCreateDeviceGenRecord,
} from "@haivivi/pms-sdk-ts-fetch";
import {
  createResourcePolicy,
  CreateResourcePolicyDto,
  listPartner,
  listResourcePolicy,
} from "@haivivi/portal-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

async function createMultipleDeviceGenRecords(count: number = 20) {
  const deviceMfrsResp = await listDeviceMfrs({ query: { _limit: 1000 } });
  const deviceMfrs = deviceMfrsResp.data;

  const deviceSellersResp = await listDeviceSellers({
    query: { _limit: 1000 },
  });
  const deviceSellers = deviceSellersResp.data;

  const deviceSeriesResp = await listDeviceSeries({
    query: { _limit: 1000 },
  });
  const deviceSeries = deviceSeriesResp.data;

  const partnerResp = await listPartner({ query: { limit: 1000 } });
  const partners = partnerResp.data;

  // Function to create a single DeviceGenRecord
  async function createDeviceGenRecord() {
    const series = faker.helpers.arrayElement(deviceSeries);
    const seller = faker.helpers.arrayElement(deviceSellers);
    const mfr = faker.helpers.arrayElement(deviceMfrs);
    const partner = faker.helpers.arrayElement(partners);

    if (
      (
        await listResourcePolicy({
          query: {
            resourceType: "DEVICE_SERIES",
            resource: series.id,
            scopes: ["PARTNER:" + partner.id],
            limit: 1,
          },
        })
      ).data.length === 0
    ) {
      //创建资源策略
      await safeCreate(() =>
        createResourcePolicy({
          body: {
            scopeLevel: "PARTNER",
            resourceType: "DEVICE_SERIES",
            displayName: `合作伙伴${partner.id}的经销商${series.id}的访问策略`,
            title: faker.string.alphanumeric(10),
            scope: partner.id,
            resource: series.id,
            displayOrder: faker.number.int({ min: 1, max: 100 }),
          } as CreateResourcePolicyDto,
        }),
      );
    }
    if (
      (
        await listResourcePolicy({
          query: {
            resourceType: "DEVICE_MFR",
            resource: mfr.id,
            scopes: ["PARTNER:" + partner.id],
            limit: 1,
          },
        })
      ).data.length === 0
    ) {
      await safeCreate(() =>
        createResourcePolicy({
          body: {
            scopeLevel: "PARTNER",
            resourceType: "DEVICE_MFR",
            displayName: `合作伙伴${partner.id}的制造商${mfr.id}的访问策略`,
            title: faker.string.alphanumeric(10),
            scope: partner.id,
            resource: mfr.id,
            displayOrder: faker.number.int({ min: 1, max: 100 }),
          } as CreateResourcePolicyDto,
        }),
      );
    }
    if (
      (
        await listResourcePolicy({
          query: {
            resourceType: "DEVICE_SELLER",
            resource: seller.id,
            scopes: ["PARTNER:" + partner.id],
            limit: 1,
          },
        })
      ).data.length === 0
    ) {
      await safeCreate(() =>
        createResourcePolicy({
          body: {
            scopeLevel: "PARTNER",
            resourceType: "DEVICE_SELLER",
            displayName: `合作伙伴${partner.id}的销售渠道${seller.id}的访问策略`,
            title: faker.string.alphanumeric(10),
            scope: partner.id,
            resource: seller.id,
            displayOrder: faker.number.int({ min: 1, max: 100 }),
          } as CreateResourcePolicyDto,
        }),
      );
    }

    const createRecordResponse = await safeCreate(() =>
      pmsCreateDeviceGenRecord({
        body: {
          type: "PRODUCTION",
          seriesId: series.id,
          sellerId: seller.id,
          mfrId: mfr.id,
          mfrWeek: `${faker.number.int({ min: 2024, max: 2028 })}${faker.number.int({ min: 1, max: 52 })}`,
          sku: faker.string.alphanumeric(10),
          quantity: faker.number.int({ min: 1, max: count }),
        },
      }),
    );
    if (!createRecordResponse) return;
    const recordId = createRecordResponse.data.id;

    // Check the status of the created record
    let recordStatus = await getDeviceGenRecord({
      path: {
        deviceGenRecordId: recordId,
      },
    });

    while (recordStatus.data.status !== "DONE") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      recordStatus = await getDeviceGenRecord({
        path: {
          deviceGenRecordId: recordId,
        },
      });
    }

    return recordId; // Return the record ID or any other info you want to track
  }

  for (let i = 0; i < 6; i++) {
    await createDeviceGenRecord();
  }
}

export const cookDevices = async (count: number = 100) => {
  await createMultipleDeviceGenRecords(count);

  const deviceDevicesResp = await listDevices({ query: { _limit: 1000 } });
  const tempDevices = deviceDevicesResp.data;
  await Promise.all(
    tempDevices.map((item) =>
      limit(async () => {
        await safeCreate(() =>
          createProjectGear({
            path: { projectSearchCriteria: `key:${settings.pal.project.key}` },
            body: {
              eid: item.eid,
              sn: item.sn,
            },
          }),
        );
        if (faker.datatype.boolean()) {
          outboundDevice({
            path: { deviceIdOrSN: item.id },
            body: {
              outboundType: faker.helpers.arrayElement(["RETAIL", "WHOLESALE"]),
            },
          });
        } else {
          inboundDevice({
            path: { deviceIdOrSN: item.id },
            body: {},
          });
        }
      }),
    ),
  );
};
