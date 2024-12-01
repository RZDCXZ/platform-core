import { Module } from '@nestjs/common';
import { AccessControlService } from '@repo/shared-module/access-control/access-control.service';

@Module({
  imports: [],
  controllers: [],
  providers: [AccessControlService],
  exports: [AccessControlService],
})
export class AccessControlModule {}
