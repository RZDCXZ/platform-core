import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";

import { DigitalContentDraftController } from "./digital-content-draft.controller";
import { DigitalContentDraftService } from "./digital-content-draft.service";
import {
  DigitalContentDraft,
  DigitalContentDraftSchema,
} from "./entities/digital-content-draft.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DigitalContentDraft.name,
        schema: DigitalContentDraftSchema,
      },
    ]),
    AuthClientModule,
  ],
  controllers: [DigitalContentDraftController],
  providers: [DigitalContentDraftService],
  exports: [DigitalContentDraftService],
})
export class DigitalContentDraftModule {}
