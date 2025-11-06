import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class ChatTopicPrompts {
  /**
   * 欢迎语提示词
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "欢迎语提示词",
    required: false,
  })
  hello?: string;
}
