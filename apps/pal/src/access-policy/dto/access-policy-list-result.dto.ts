import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { Album } from "src/album";
import { AudioTrack } from "src/audio-track";
import { Character } from "src/character";
import { ChatTopic } from "src/chat-topic";
import { Podcast } from "src/podcast";
import { Voice } from "src/voice";

import { AccessPolicyDoc } from "../entities/access-policy.entity";

export class AccessPolicyListResult extends AccessPolicyDoc {
  @IsOptional()
  @ApiProperty({ type: Character })
  character?: Character;

  @IsOptional()
  @ApiProperty({ type: Voice })
  voice?: Voice;

  @IsOptional()
  @ApiProperty({ type: ChatTopic })
  chatTopic?: ChatTopic;

  @IsOptional()
  @ApiProperty({ type: Podcast })
  podcast?: Podcast;

  @IsOptional()
  @ApiProperty({ type: AudioTrack })
  audioTrack?: AudioTrack;

  @IsOptional()
  @ApiProperty({ type: Album })
  album?: Album;

  @IsOptional()
  @ApiProperty()
  id?: string;

  @IsOptional()
  @ApiProperty()
  createAt?: Date;

  @IsOptional()
  @ApiProperty()
  updateAt?: Date;
}
