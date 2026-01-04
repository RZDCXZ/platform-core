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
import { BadRequestException, Injectable } from "@nestjs/common";
import { dotToCamel } from "@repo/ts-utils/env";
import { get, toLower } from "lodash";

import { errCodes } from "src/common";
import { settings } from "src/config";

import { PalAppCreateUserDeviceDto } from "./dto/create-user-device.dto";
import { PalAppUserDevice } from "./entities/user-device.entity";

@Injectable()
export class UserDeviceService {
  async upsert(
    userId: string,
    createDto: PalAppCreateUserDeviceDto,
  ): Promise<PalAppUserDevice> {
    const bundleIdKey = dotToCamel(createDto.appBundleId);
    const userDeviceConfig = get(settings.userDevice, bundleIdKey, "");
    if (!userDeviceConfig) {
      console.error(
        `Unknown app bundle id: ${createDto.appBundleId}`,
        bundleIdKey,
        userDeviceConfig,
      );
      throw new BadRequestException({
        code: errCodes.UNKNOWN_APP_BUNDLE_ID,
        message: "Unknown app bundle id.",
        details: [
          {
            message: `AppBundleId ${createDto.appBundleId} unknown.`,
            field: "appBundleId",
          },
        ],
      });
    }
    const platformKey = toLower(createDto.devicePlatform);
    const platformConfig = userDeviceConfig[platformKey];
    const projectKey = get(platformConfig, "projectKey", "");
    const providerKey = get(platformConfig, "providerKey", "");
    if (!platformConfig || !projectKey || !providerKey) {
      throw new BadRequestException({
        code: errCodes.UNKNOWN_PLATFORM,
        message: "Unknown platform for app bundle id.",
        details: [
          {
            message: `AppBundleId ${createDto.appBundleId} has no config for platform ${createDto.devicePlatform}.`,
            field: "devicePlatform",
          },
        ],
      });
    }
    const existingDevice = await this.findByKeys(
      userId,
      projectKey,
      providerKey,
    );

    if (existingDevice) {
      const updateBody: UpdateDeviceDto = {
        deviceToken: createDto.deviceToken,
        devicePlatform: createDto.devicePlatform,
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
        projectKey: projectKey,
        providerKey: providerKey,
        deviceToken: createDto.deviceToken,
        devicePlatform: createDto.devicePlatform,
        deviceModel: createDto.deviceModel,
        appBundleId: createDto.appBundleId,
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
        _count: false,
      },
    } as ListDevicesData);

    if (res.data.length > 0) {
      return PalAppUserDevice.transToInstance(res.data[0]);
    }

    return null;
  }
}
