import {
  getProject,
  getProjectGear,
  getProjectGearBySn,
} from '@haivivi-platform/aiot-sdk-ts';
import { Injectable } from '@nestjs/common';

import { settings } from 'src/config';

import { GearSettings } from './entities/gear-settings.entity';
import { ProjectSettings } from './entities/project-settings.entity';

@Injectable()
export class SettingsService {
  async getProjectSettings(): Promise<ProjectSettings> {
    const projectRes = await getProject({
      path: {
        projectKeyOrId: settings.aiot.project.key,
      },
    });
    return {
      data: projectRes?.data?.data,
    };
  }

  async getGearSettingsById(gearId: string): Promise<GearSettings> {
    const gearRes = await getProjectGear({
      path: {
        projectKeyOrId: settings.aiot.project.key,
        gearId,
      },
    });
    return {
      data: gearRes?.data?.data,
    };
  }

  async getGearSettingsBySn(gearSn: string): Promise<GearSettings> {
    const gearRes = await getProjectGearBySn({
      path: {
        projectKeyOrId: settings.aiot.project.key,
      },
      body: {
        sn: gearSn,
      },
    });
    return {
      data: gearRes?.data?.data as string,
    };
  }
}
