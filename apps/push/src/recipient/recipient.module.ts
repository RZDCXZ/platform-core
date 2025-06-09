import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";
import { CRON_RECIPIENT_USER_SYNC } from "src/config/constants";
import { ProjectModule } from "src/project/project.module";

import { Recipient, RecipientSchema } from "./entities/recipient.entity";
import { RecipientController } from "./recipient.controller";
import { RecipientService } from "./recipient.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Recipient.name,
        schema: RecipientSchema,
      },
    ]),
    ProjectModule,
    AuthClientModule,
    BullModule.registerQueue({
      name: CRON_RECIPIENT_USER_SYNC,
    }),
  ],
  controllers: [RecipientController],
  providers: [RecipientService],
  exports: [RecipientService],
})
export class RecipientModule {}
