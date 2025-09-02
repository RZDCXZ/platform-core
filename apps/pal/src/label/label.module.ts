import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import {
  ChatTopic,
  ChatTopicSchema,
} from "src/chat-topic/entities/chat-topic.entity";
import { Podcast, PodcastSchema } from "src/podcast/entities/podcast.entity";
import { Voice, VoiceSchema } from "src/voice/entities/voice.entity";

import { Label, LabelSchema } from "./entities/label.entity";
import { LabelController } from "./label.controller";
import { LabelService } from "./label.service";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Label.name, schema: LabelSchema }]),
    MongooseModule.forFeature([
      { name: Character.name, schema: CharacterSchema },
    ]),
    MongooseModule.forFeature([
      { name: ChatTopic.name, schema: ChatTopicSchema },
    ]),
    MongooseModule.forFeature([{ name: Voice.name, schema: VoiceSchema }]),
    MongooseModule.forFeature([{ name: Podcast.name, schema: PodcastSchema }]),
  ],

  providers: [LabelService],
  controllers: [LabelController],
  exports: [LabelService],
})
export class LabelModule {}
