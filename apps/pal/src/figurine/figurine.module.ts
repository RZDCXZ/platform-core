import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CharacterModule } from "src/character";

import { Figurine, FigurineSchema } from "./entities/figurine.entity";
import { FigurineController } from "./figurine.controller";
import { FigurineService } from "./figurine.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Figurine.name,
        schema: FigurineSchema,
      },
    ]),
    CharacterModule,
  ],
  controllers: [FigurineController],
  providers: [FigurineService],
  exports: [FigurineService],
})
export class FigurineModule {}
