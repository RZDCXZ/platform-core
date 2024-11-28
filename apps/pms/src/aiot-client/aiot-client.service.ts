import { CoreAPIClient } from '@haivivi/aiot-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { settings } from 'src/config';

@Injectable()
export class AiotClientService {
  constructor(
    @Inject('AIOT_CLIENT') private readonly aiotClient: CoreAPIClient,
  ) {}

  async initProject() {
    const { project } = settings.aiot;
    await this.aiotClient.upsertProject({ body: project });
  }
}
