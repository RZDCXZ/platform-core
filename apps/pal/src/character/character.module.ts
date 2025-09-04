import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Figurine,
  FigurineSchema,
} from "src/figurine/entities/figurine.entity";
import { MqttModule } from "src/mqtt";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";

import { CharacterController } from "./character.controller";
import { CharacterListener } from "./character.listener";
import { CharacterService } from "./character.service";
import { Character, CharacterSchema } from "./entities/character.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Character.name,
        schema: CharacterSchema,
      },
      {
        name: Trigger.name,
        schema: TriggerSchema,
      },
      {
        name: Figurine.name,
        schema: FigurineSchema,
      },
    ]),
    MqttModule,
  ],
  controllers: [CharacterController],
  providers: [CharacterService, CharacterListener],
  exports: [CharacterService],
})
export class CharacterModule {}
