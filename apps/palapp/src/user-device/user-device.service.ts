import {
  createDevice,
  CreateDeviceDto,
  getProject,
  getProvider,
  listDevices,
  ListDevicesData,
  updateDevice,
  UpdateDeviceDto,
} from "@haivivi/push-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppCreateUserDeviceDto } from "./dto/create-user-device.dto";
import { PalAppUserDevice } from "./entities/user-device.entity";

@Injectable()
export class UserDeviceService {
  async upsert(
    userId: string,
    createDto: PalAppCreateUserDeviceDto,
  ): Promise<PalAppUserDevice> {
    const existingDevice = await this.findByKeys(
      userId,
      createDto.projectKey,
      createDto.providerKey,
    );

    if (existingDevice) {
      const updateBody: UpdateDeviceDto = {
        deviceToken: createDto.deviceToken,
        platform: createDto.platform,
        deviceModel: createDto.deviceModel,
        lastActiveTime: new Date(),
      };

      const res = await updateDevice({
        path: { deviceId: existingDevice.id },
        body: updateBody,
      });

      return PalAppUserDevice.transToInstance(res.data);
    } else {
      const createBody: CreateDeviceDto = {
        userId,
        projectKey: createDto.projectKey,
        providerKey: createDto.providerKey,
        deviceToken: createDto.deviceToken,
        platform: createDto.platform,
        deviceModel: createDto.deviceModel,
        lastActiveTime: new Date(),
      };

      const res = await createDevice({
        body: createBody,
      });

      return PalAppUserDevice.transToInstance(res.data);
    }
  }

  private async findByKeys(
    userId: string,
    projectKey: string,
    providerKey: string,
  ): Promise<PalAppUserDevice | null> {
    const project = await getProject({
      path: { searchCriteria: `key:${projectKey}` },
    });
    const provider = await getProvider({
      path: { searchCriteria: `key:${providerKey}` },
    });

    const res = await listDevices({
      query: {
        userId,
        projectId: project.data.id,
        providerId: provider.data.id,
        _limit: 1,
      },
    } as ListDevicesData);

    if (res.data.length > 0) {
      return PalAppUserDevice.transToInstance(res.data[0]);
    }

    return null;
  }
}
