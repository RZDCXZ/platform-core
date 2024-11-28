import { CoreAPIClient as AiotCoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { settings } from 'src/config';

import { GearSettings } from './entities/gear-settings.entity';
import { ProjectSettings } from './entities/project-settings.entity';

@Injectable()
export class SettingsService {
  constructor(
    @Inject('AIOT_CLIENT') private readonly aiotClient: AiotCoreAPIClient,
  ) {}

  async getProjectSettings(): Promise<ProjectSettings> {
    const projectRes = await this.aiotClient.getProject({
      projectKeyOrId: settings.aiot.project.key,
    });
    return {
      data: projectRes?.data?.data,
    };
  }

  async getGearSettingsById(gearId: string): Promise<GearSettings> {
    const gearRes = await this.aiotClient.getProjectGear({
      projectKeyOrId: settings.aiot.project.key,
      gearId,
    });
    return {
      data: gearRes?.data?.data,
    };
  }

  async getGearSettingsBySn(gearSn: string): Promise<GearSettings> {
    const gearRes = await this.aiotClient.getProjectGearBySn({
      projectKeyOrId: settings.aiot.project.key,
      body: {
        sn: gearSn,
      },
    });
    return {
      data: gearRes?.data?.data,
    };
  }
}
