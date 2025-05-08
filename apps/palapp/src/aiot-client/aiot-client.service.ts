import { upsertProject } from "@haivivi/aiot-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { settings, storage } from "src/config";

@Injectable()
export class AiotClientService {
  async initProject() {
    const { project: projectBody } = settings.aiot;
    const resp = await upsertProject({ body: projectBody });

    if (resp.data.shortId) {
      const { project } = storage;
      storage.project = {
        ...project,
        shortId: resp.data.shortId,
      };
    }
  }
}
