import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { ChatTopicDoc } from "../entities/chat-topic.entity";

export class CreateChatTopicDto extends OmitType(ChatTopicDoc, [
  "tunedLLM",
  "triggerCount",
  "tunedLLMBackup",
  "labels",
] as const) {
  /**
   * 聊天主题的LLM Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMId?: string;
  /**
   * 聊天主题的LLM备用Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMBackupId?: string | null;

  /**
   * labels
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
