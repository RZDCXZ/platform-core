import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { ChatTopicDoc } from "../entities/chat-topic.entity";

export class CreateChatTopicDto extends OmitType(ChatTopicDoc, [
  "tunedLLM",
] as const) {
  /**
   * 聊天主题的LLM Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMId?: string;
}
