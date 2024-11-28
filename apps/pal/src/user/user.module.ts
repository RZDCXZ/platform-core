import { Module } from '@nestjs/common';

import { AuthClientModule } from 'src/auth-client';

import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [AuthClientModule],
  providers: [UserService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
