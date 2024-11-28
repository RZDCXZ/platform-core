import { Module } from '@nestjs/common';

import { CharacterModule } from 'src/character';
import { PalClientModule } from 'src/pal-client';
import { UserModule } from 'src/user';
import { VirtualDeviceModule } from 'src/virtual-device';

import { InvitationController } from './invitation.controller';
import { InvitationService } from './invitation.service';

@Module({
  imports: [PalClientModule, VirtualDeviceModule, CharacterModule, UserModule],
  controllers: [InvitationController],
  providers: [InvitationService],
  exports: [],
})
export class InvitationModule {}
