import { getProject, getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { settings } from "src/config";

import { GearSettings } from "./entities/gear-settings.entity";
import { ProjectSettings } from "./entities/project-settings.entity";

@Injectable()
export class SettingsService {
  async getProjectSettings(): Promise<ProjectSettings> {
    const projectRes = await getProject({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
    });
    return {
      data: projectRes?.data?.data,
    };
  }

  async getGearSettingsById(gearId: string): Promise<GearSettings> {
    const gearRes = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gearId,
      },
    });
    return {
      data: gearRes?.data?.data,
    };
  }

  async getGearSettingsBySn(gearSn: string): Promise<GearSettings> {
    const gearRes = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `sn:${gearSn}`,
      },
    });
    return {
      data: gearRes?.data?.data as string,
    };
  }
}
