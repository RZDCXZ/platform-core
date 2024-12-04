import { upsertProject } from '@haivivi-platform/aiot-sdk-ts';
import { Injectable } from '@nestjs/common';

import { settings } from 'src/config';

@Injectable()
export class AiotClientService {
  async initProject() {
    const { project } = settings.aiot;
    await upsertProject({ body: project });
  }
}
