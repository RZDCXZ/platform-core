import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";

import { SMSTemplate, SMSTemplateSchema } from "./entities/sms-template.entity";
import { SMSTemplateController } from "./sms-template.controller";
import { SMSTemplateService } from "./sms-template.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: SMSTemplate.name,
        schema: SMSTemplateSchema,
      },
    ]),
    ProjectModule,
    ProviderModule,
  ],
  controllers: [SMSTemplateController],
  providers: [SMSTemplateService],
  exports: [SMSTemplateService],
})
export class SMSTemplateModule {}
