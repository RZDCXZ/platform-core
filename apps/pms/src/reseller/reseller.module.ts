import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Reseller, ResellerSchema } from "./entities/reseller.entity";
import { ResellerController } from "./reseller.controller";
import { ResellerService } from "./reseller.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Reseller.name,
        schema: ResellerSchema,
      },
    ]),
  ],
  controllers: [ResellerController],
  providers: [ResellerService],
  exports: [ResellerService],
})
export class ResellerModule {}
