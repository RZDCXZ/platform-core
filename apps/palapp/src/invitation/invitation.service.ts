import {
  Invitation,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class InvitationService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async get(id: string): Promise<Invitation> {
    const res = await this.palClient.getInvitation({
      invitationId: id,
    });
    return res.data;
  }
}
