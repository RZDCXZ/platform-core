import { IsMongoId, IsOptional } from "class-validator";

export class PalAppSwitchToAIModeDto {
  /**
   * 聊天主题ID
   */
  @IsOptional()
  @IsMongoId()
  chatTopicId?: string;
}
