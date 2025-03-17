import {
  countProjectGears,
  Gear,
  getGearState,
  getProjectGearBySn,
} from '@haivivi/aiot-sdk-ts-fetch';
import { getUser } from '@haivivi/auth-sdk-ts-fetch';
import {
  countVirtualDevices,
  DeviceLog,
  getMembershipByUser,
  getVirtualDeviceBySn,
  listDeviceLogs,
  ListDeviceLogsData,
  listPayments,
  ListPaymentsData,
  Payment,
} from '@haivivi/pal-sdk-ts-fetch';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { maskPhoneNumber } from '@repo/ts-utils/helpers';
import { Model } from 'mongoose';

import { errCodes } from 'src/common';
import { settings } from 'src/config';
import { Device, DeviceDocument } from 'src/device';
import { SerialNumber } from 'src/device-gen-record/utilities/sn';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { ProductService } from 'src/product';

import { WorkPalPaymentsQuery } from './dto/list-pal-payments.dto';
import { ListStockItemQuery } from './dto/list-stock-item.dto';
import { StockItem } from './entities/stock-item.entity';
import { WorkAIotInfo } from './entities/work-aiot-info';
import { WorkPalDeviceLog } from './entities/work-pal-device-log';
import { WorkPalInfo } from './entities/work-pal-info';
import { WorkPalPayment } from './entities/work-pal-payment';
import { WorkPmsInfo } from './entities/work-pms-info';
import { WorkSnInfoResult } from './entities/work-sn-info-result';

export type ListPalResult<T> = {
  list: T[];
  count: number;
};

@Injectable()
export class WorkService {
  constructor(
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
    private readonly productService: ProductService,
  ) {}

  async countStockItem(query: ListStockItemQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceModel.countDocuments(filter).exec();
  }
  async listStockItem(query: ListStockItemQuery): Promise<StockItem[]> {
    const { filter, sort, limit = 10, offset = 0 } = buildMongooseQuery(query);
    const result = await this.deviceModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
    return result.map((v) => {
      const {
        sn,
        sku,
        mfrWeek,
        seller,
        status,
        activateIp,
        stockState,
        statusUpdateAt,
        abnormalStates,
        salesOrderNo,
      } = v;

      return {
        sn,
        sku,
        sellerName: seller?.sellerName || '',
        mfrWeek,
        status,
        statusUpdateAt,
        stockResellerName: stockState?.reseller?.name || '',
        stockStatus: stockState?.status,
        stockStatusUpdateAt: stockState?.updateAt,
        stockOutboundType: stockState?.outboundType,
        activateIp: activateIp,
        abnormalStates,
        salesOrderNo,
      };
    });
  }

  async getWorkSnInfo(sn: string): Promise<WorkSnInfoResult> {
    try {
      const serialNumber = SerialNumber.decodeSn(sn);

      return {
        sn,
        seriesNo: serialNumber.model,
        mfrNo: serialNumber.manufacturer,
        sellerNo: serialNumber.salesChannel,
        year: serialNumber.year,
        week: serialNumber.week,
      };
    } catch (error) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device by sn ${sn} not found.`,
        details: [
          {
            message: `Device by sn ${sn} not found.`,
            field: 'sn',
          },
        ],
      });
    }
  }

  async getWorkSnInfoAIot(sn: string): Promise<WorkAIotInfo> {
    const projectKeyOrId = settings.aiot.project.key;
    const gearResp = await getProjectGearBySn({
      path: {
        projectKeyOrId,
      },
      body: {
        sn,
      },
    });

    const gear = gearResp.data as Gear;
    const {
      firstSeenAt: activateAt,
      firstSeenIp: activateIp,
      lastSeenAt,
      lastSeenIp,
      id: gearId,
    } = gear;
    const stateResp = await getGearState({
      path: {
        gearId,
        projectKeyOrId,
      },
    });
    const state = stateResp.data;
    return { activateAt, activateIp, lastSeenAt, lastSeenIp, state };
  }

  async getWorkSnInfoPms(sn: string): Promise<WorkPmsInfo> {
    const device = await this.deviceModel.findOne({ sn }).exec();
    if (!device) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device by sn ${sn} not found.`,
        details: [
          {
            message: `Device by sn ${sn} not found.`,
            field: 'sn',
          },
        ],
      });
    }

    const product = await this.productService.getBySku(device.sku);
    return {
      sku: device.sku,
      productPicture: product?.picture,
      seriesName: device.series?.seriesName || '',
      mfrName: device.mfr?.mfrName || '',
      sellerName: device.seller?.sellerName || '',
      status: device.status,
      stockStatus: device.stockState?.status,
      outboundType: device.stockState?.outboundType,
      abnormalStates: device.abnormalStates,
    };
  }
  async listWorkSnInfoPalPayments(
    sn: string,
    query?: WorkPalPaymentsQuery,
  ): Promise<ListPalResult<WorkPalPayment>> {
    const { data: vDevice } = await getVirtualDeviceBySn({ path: { sn } });
    const {
      data: payments,
      response: { headers },
    } = await listPayments({
      query: {
        uid: vDevice.uid,
        ...query,
      },
    } as ListPaymentsData);

    const count = Number(headers.get('x-total-count'));
    return {
      list: payments.map((payment: Payment) => {
        let expireAtAfterPurchase = '';
        try {
          const payloadData = JSON.parse(payment?.data);
          expireAtAfterPurchase = payloadData?.expireAtAfterPurchase;
        } catch (err) {}
        return {
          planType:
            payment?.subscription?.plan?.type || payment?.order?.plan?.type,
          planName:
            payment?.subscription?.plan?.name || payment?.order?.plan?.name,
          createAt: payment.createAt,
          expireAtAfterPurchase,
        };
      }),
      count,
    };
  }
  async listWrokSnInfoPalDeviceLogs(
    sn: string,
    query?: WorkPalPaymentsQuery,
  ): Promise<ListPalResult<WorkPalDeviceLog>> {
    const projectKeyOrId = settings.aiot.project.key;

    const { data: projectGear } = await getProjectGearBySn({
      path: {
        projectKeyOrId,
      },
      body: {
        sn,
      },
    });
    const {
      data: deviceLogs,
      response: { headers },
    } = await listDeviceLogs({
      query: {
        gearIds: [projectGear.id],
        ...query,
      },
    } as ListDeviceLogsData);
    const count = Number(headers.get('x-total-count'));
    return {
      list: deviceLogs.map((deviceLog: DeviceLog) => {
        let payload = deviceLog.payload;

        try {
          // 将 payload 解析为对象，只截取 text 字段的前 20 个字符
          const parsedPayload = JSON.parse(payload);
          const text = parsedPayload.text;
          if (text && text.length > 20) {
            // 截取前 20 个字符，并重新构造为 JSON 字符串
            parsedPayload.text = text.substring(0, 20) + '...';
            payload = JSON.stringify(parsedPayload);
          }
        } catch (error) {
          // 解析失败时，保留原始 payload 字符串
        }

        return {
          createAt: deviceLog.createAt,
          type: deviceLog.type,
          payload, // 保持 payload 作为字符串
        };
      }),
      count,
    };
  }

  /**
   * PAL系统信息查询接口
   * @param sn
   */
  async getWorkSnInfoPal(sn: string): Promise<WorkPalInfo> {
    const { data: vDevice } = await getVirtualDeviceBySn({ path: { sn } });
    const { data: user } = await getUser({
      path: {
        userId: vDevice.uid,
      },
    });
    const projectKeyOrId = settings.aiot.project.key;

    const [
      { data: countVirtualDevicesData },
      { data: countGearsData },
      { data: memberInfo },
    ] = await Promise.all([
      countVirtualDevices({ path: { uid: user.id } }),
      countProjectGears({ path: { bindTo: user.id, projectKeyOrId } }),
      getMembershipByUser({ body: { uid: user.id } }),
    ]);
    return {
      virtualDevice: {
        characterType: vDevice?.character?.type,
        characterName: vDevice.name || vDevice?.character?.name,
        bindAt: vDevice.bindAt,
        createAt: vDevice.createAt,
        updateAt: vDevice.updateAt,
        hasKidInfo: Boolean(vDevice.child),
        voicer: vDevice?.character?.voice?.voicer,
        presetPromptsNum: vDevice.presetPrompts.length,
        hasPrompt: Boolean(vDevice.prompt),
      },
      user: {
        createAt: user.createAt,
        phone: maskPhoneNumber(user.phone),
        dialingPrefix: user.dialingPrefix,
        registerIp: user.registerIp,
        idVerified: Boolean(user?.identity?.verified),
        vdTtl: countVirtualDevicesData.count,
        deviceTtl: countGearsData.count,
        gtmLabels: memberInfo.gtmLabels,
        expireAt: memberInfo.expireAt,
      },
    };
  }
}
