import { getInvitation, Invitation } from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

@Injectable()
export class InvitationService {
  async get(id: string): Promise<Invitation> {
    const res = await getInvitation({
      path: {
        invitationId: id,
      },
    });
    return res.data;
  }
}
