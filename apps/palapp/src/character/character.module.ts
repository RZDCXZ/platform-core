import { Module } from '@nestjs/common';

import { PalClientModule } from 'src/pal-client';

import { CharacterController } from './character.controller';
import { CharacterService } from './character.service';

@Module({
  imports: [PalClientModule],
  controllers: [CharacterController],
  providers: [CharacterService],
  exports: [CharacterService],
})
export class CharacterModule {}
