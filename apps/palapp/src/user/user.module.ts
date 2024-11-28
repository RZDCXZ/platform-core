import { Module } from '@nestjs/common';

import { AiotClientModule } from 'src/aiot-client';
import { AuthClientModule } from 'src/auth-client';
import { PalClientModule } from 'src/pal-client';

import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [AuthClientModule, PalClientModule, AiotClientModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
