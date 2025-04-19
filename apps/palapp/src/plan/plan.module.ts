import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { PlanController } from "./plan.controller";
import { PlanService } from "./plan.service";

@Module({
  imports: [PalClientModule],
  controllers: [PlanController],
  providers: [PlanService],
  exports: [PlanService],
})
export class PlanModule {}
