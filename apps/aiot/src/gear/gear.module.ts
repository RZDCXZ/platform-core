import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";
import { RedisModule } from "src/redis";

import { Gear, GearSchema } from "./entities/gear.entity";
import { GearController } from "./gear.controller";
import { GearService } from "./gear.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Gear.name,
        schema: GearSchema,
      },
    ]),
    RedisModule,
    AuthClientModule,
  ],
  controllers: [GearController],
  providers: [GearService],
  exports: [GearService],
})
export class GearModule {}
