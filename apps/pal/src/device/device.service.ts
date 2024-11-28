import {
  DeviceStatus,
  ListDevicesRequest,
  CoreAPIClient as PmsCoreAPIClient,
} from '@haivivi/pms-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';

import { settings } from 'src/config';

import { CreatePalDeviceDto } from './dto/create-device.dto';
import { ListPalDeviceQuery } from './dto/list-device.dto';
import { UpdatePalDeviceDto } from './dto/update-device.dto';
import { PalDevice } from './entities/device.entity';

export type ListDeviceResult = {
  list: PalDevice[];
  count: number;
};

@Injectable()
export class DeviceService {
  constructor(
    @Inject('PMS_CLIENT') private readonly pmsClient: PmsCoreAPIClient,
  ) {}

  async create(createDto: CreatePalDeviceDto): Promise<PalDevice> {
    const { status, activeAt, lastSeenAt, ...rest } = createDto;
    const res = await this.pmsClient.createDevice({
      body: {
        ...rest,
        ...(status && { status: DeviceStatus[status] }),
        ...(activeAt && { activeAt: activeAt.toISOString() }),
        ...(lastSeenAt && { lastSeenAt: lastSeenAt.toISOString() }),
      },
    });
    return plainToClass(PalDevice, res.data);
  }

  async list(query: ListPalDeviceQuery): Promise<ListDeviceResult> {
    const { activeAt_gt, activeAt_lt, status, ...rest } = query;
    const res = await this.pmsClient.listDevices({
      ...rest,
      bu: settings.init.device.bu,
      ...(activeAt_gt && { activeAt_gt: activeAt_gt.toISOString() }),
      ...(activeAt_lt && { activeAt_lt: activeAt_lt.toISOString() }),
      ...(status && { status: DeviceStatus[status] }),
    } as ListDevicesRequest);
    const list = res.data.map((device) => plainToClass(PalDevice, device));
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalDevice> {
    const res = await this.pmsClient.getDevice({
      deviceIdOrSN: id,
    });
    return plainToClass(PalDevice, res.data);
  }

  async getByEid(eid: string): Promise<PalDevice> {
    const res = await this.pmsClient.getDeviceByEid({
      body: {
        eid,
      },
    });
    return res.data ? plainToClass(PalDevice, res.data) : null;
  }

  async getBySn(sn: string): Promise<PalDevice> {
    const res = await this.pmsClient.getDeviceBySn({
      body: {
        sn,
      },
    });
    return res.data ? plainToClass(PalDevice, res.data) : null;
  }

  async update(id: string, updateDto: UpdatePalDeviceDto): Promise<PalDevice> {
    const { status, activeAt, lastSeenAt, ...rest } = updateDto;
    const res = await this.pmsClient.updateDevice({
      deviceIdOrSN: id,
      body: {
        ...rest,
        ...(status && { status: DeviceStatus[status] }),
        ...(activeAt && { activeAt: activeAt.toISOString() }),
        ...(lastSeenAt && { lastSeenAt: lastSeenAt.toISOString() }),
      },
    });
    return plainToClass(PalDevice, res.data);
  }

  async delete(id: string) {
    return await this.pmsClient.deleteDevice({
      deviceIdOrSN: id,
    });
  }
}
