import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Public } from 'src/auth';
import { CharacterService, PalAppCharacter } from 'src/character';
import { iosStringToDate } from 'src/lib/lang/time';
import { PalAppUser, UserService } from 'src/user';
import { VirtualDeviceService } from 'src/virtual-device';

import { PalAppInvitation } from './entities/invitation.entity';
import { InvitationService } from './invitation.service';

@ApiTags('invitations')
@Public()
@Controller('invitations')
export class InvitationController {
  constructor(
    private readonly virtualDeviceService: VirtualDeviceService,
    private readonly characterService: CharacterService,
    private readonly userService: UserService,
    private readonly invitationService: InvitationService,
  ) {}

  /**
   * Find invitation by id
   */
  @ApiOperation({ operationId: 'getInvitation' })
  @ApiOkResponse({
    description: 'The invitation with expected id.',
    type: PalAppInvitation,
  })
  @Get(':invitationId')
  async get(@Param('invitationId') invitationId: string) {
    const invitation = await this.invitationService.get(invitationId);

    const virtualDevice = await this.virtualDeviceService.get(
      invitation.virtualDeviceId,
    );

    let character: PalAppCharacter, user: PalAppUser;
    if (virtualDevice.characterId) {
      character = await this.characterService.get(virtualDevice.characterId);
    }

    if (invitation.createBy) {
      user = await this.userService.getUserProfile(invitation.createBy);
    }

    const palappInvitation = new PalAppInvitation();
    palappInvitation.code = invitation.code;
    palappInvitation.creatorName = user?.nickname || user?.name;
    palappInvitation.expireAt = iosStringToDate(invitation.expireAt);
    palappInvitation.id = invitation.id;
    palappInvitation.status = invitation.status;
    palappInvitation.vdAvatar = virtualDevice.avatar || character?.avatar;
    palappInvitation.vdChildName = virtualDevice.child?.name;
    palappInvitation.vdName = virtualDevice.name;
    palappInvitation.virtualDeviceId = invitation.virtualDeviceId;
    return palappInvitation;
  }
}
