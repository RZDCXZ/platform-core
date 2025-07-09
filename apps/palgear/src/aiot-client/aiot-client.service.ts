import { upsertProject } from "@haivivi/aiot-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { settings } from "src/config";

@Injectable()
export class AiotClientService {
  async initProject() {
    const { project } = settings.aiot;
    await upsertProject({ body: project });
  }
}
