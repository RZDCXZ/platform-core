import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { ProjectModule } from "src/project/project.module";
import {
  SMSTemplate,
  SMSTemplateSchema,
} from "src/sms-template/entities/sms-template.entity";

import { Provider, ProviderSchema } from "./entities/provider.entity";
import { ProviderController } from "./provider.controller";
import { ProviderService } from "./provider.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Provider.name,
        schema: ProviderSchema,
      },
      {
        name: SMSTemplate.name,
        schema: SMSTemplateSchema,
      },
    ]),
    ProjectModule,
  ],
  controllers: [ProviderController],
  providers: [ProviderService],
  exports: [ProviderService],
})
export class ProviderModule {}
