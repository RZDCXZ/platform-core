import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CharacterModule } from 'src/character';
import { VoiceModule } from 'src/voice';

import { AccessPolicyController } from './access-policy.controller';
import { AccessPolicyService } from './access-policy.service';
import {
  AccessPolicy,
  AccessPolicySchema,
} from './entities/access-policy.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AccessPolicy.name, schema: AccessPolicySchema },
    ]),
    VoiceModule,
    CharacterModule,
  ],
  controllers: [AccessPolicyController],
  providers: [AccessPolicyService],
  exports: [AccessPolicyService],
})
export class AccessPolicyModule {}
