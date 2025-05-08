import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Leads, LeadsSchema } from "./entities/leads.entity";
import { LeadsController } from "./leads.controller";
import { LeadsService } from "./leads.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Leads.name,
        schema: LeadsSchema,
      },
    ]),
  ],
  controllers: [LeadsController],
  providers: [LeadsService],
  exports: [LeadsService],
})
export class LeadsModule {}
