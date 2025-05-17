import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { MqttModule } from "src/mqtt";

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
    ]),
    MqttModule,
  ],
  controllers: [CharacterController],
  providers: [CharacterService, CharacterListener],
  exports: [CharacterService],
})
export class CharacterModule {}
