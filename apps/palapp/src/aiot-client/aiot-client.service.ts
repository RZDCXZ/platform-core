import { CoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { settings, storage } from 'src/config';

@Injectable()
export class AiotClientService {
  constructor(
    @Inject('AIOT_CLIENT') private readonly aiotClient: CoreAPIClient,
  ) {}

  async initProject() {
    const { project: projectBody } = settings.aiot;
    const resp = await this.aiotClient.upsertProject({ body: projectBody });

    if (resp.data.shortId) {
      const { project } = storage;
      storage.project = { ...project, shortId: resp.data.shortId };
    }
  }
}
