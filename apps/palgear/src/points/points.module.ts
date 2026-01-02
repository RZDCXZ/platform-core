import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { PointsController } from "./points.controller";

@Module({
  imports: [PalClientModule],
  controllers: [PointsController],
})
export class PointsModule {}

