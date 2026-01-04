import { Module } from "@nestjs/common";

import { AiotClientModule } from "src/aiot-client";
import { PalClientModule } from "src/pal-client";

import { PointsController } from "./points.controller";
import { PointsService } from "./points.service";

@Module({
  imports: [PalClientModule, AiotClientModule],
  controllers: [PointsController],
  providers: [PointsService],
  exports: [PointsService],
})
export class PointsModule {}

