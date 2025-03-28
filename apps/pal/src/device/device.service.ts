import {
  createDevice,
  deleteDevice,
  getDevice,
  getDeviceByEid,
  getDeviceBySn,
  listDevices,
  ListDevicesData,
  updateDevice,
} from '@haivivi/pms-sdk-ts-fetch';
import { Injectable } from '@nestjs/common';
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
  async create(createDto: CreatePalDeviceDto): Promise<PalDevice> {
    const { status, ...rest } = createDto;
    const res = await createDevice({
      body: {
        ...rest,
        ...(status && { status: status }),
      },
    });
    return plainToClass(PalDevice, res.data);
  }

  async list(query: ListPalDeviceQuery): Promise<ListDeviceResult> {
    const { sn, sku, seriesId, status, sellerId, mfrId, ...rest } = query;
    const res = await listDevices({
      query: {
        ...rest,
        bu: settings.init.device.bu,
        ...(sn && { sn: [sn] }),
        ...(sku && { sku: [sku] }),
        ...(seriesId && { seriesId: [seriesId] }),
        ...(sellerId && { sellerId: [sellerId] }),
        ...(mfrId && { mfrId: [mfrId] }),
        ...(status && { status: [status] }),
      },
    } as ListDevicesData);
    const list = res.data.map((device) => plainToClass(PalDevice, device));
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
  }

  async get(id: string): Promise<PalDevice> {
    const res = await getDevice({
      path: {
        deviceIdOrSN: id,
      },
    });
    return plainToClass(PalDevice, res.data);
  }

  async getByEid(eid: string): Promise<PalDevice> {
    const res = await getDeviceByEid({
      body: {
        eid,
      },
    });
    return res.data ? plainToClass(PalDevice, res.data) : null;
  }

  async getBySn(sn: string): Promise<PalDevice> {
    const res = await getDeviceBySn({
      body: {
        sn,
      },
    });
    return res.data ? plainToClass(PalDevice, res.data) : null;
  }

  async update(id: string, updateDto: UpdatePalDeviceDto): Promise<PalDevice> {
    const { status, ...rest } = updateDto;
    const res = await updateDevice({
      path: {
        deviceIdOrSN: id,
      },
      body: {
        ...rest,
        ...(status && { status: status }),
      },
    });
    return plainToClass(PalDevice, res.data);
  }

  async delete(id: string) {
    return await deleteDevice({
      path: {
        deviceIdOrSN: id,
      },
    });
  }
}
