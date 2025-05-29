import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Figurine, FigurineModule, FigurineSchema } from "src/figurine";

import {
  FigurineCard,
  FigurineCardSchema,
} from "./entities/figurine-card.entity";
import { FigurineCardController } from "./figurine-card.controller";
import { FigurineCardService } from "./figurine-card.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: FigurineCard.name,
        schema: FigurineCardSchema,
      },
      {
        name: Figurine.name,
        schema: FigurineSchema,
      },
    ]),
    FigurineModule,
  ],
  controllers: [FigurineCardController],
  providers: [FigurineCardService],
  exports: [FigurineCardService],
})
export class FigurineCardModule {}
