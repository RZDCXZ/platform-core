import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class TunedLLMBaseDoc {
  /**
   * 预训练模型名称
   */
  @IsString()
  @ApiProperty({ type: String, description: "预训练模型名称" })
  @Prop()
  name!: string;

  /**
   * 预训练模型唯一 key
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ type: String, description: "预训练模型唯一 key" })
  @Prop({ unique: true })
  key!: string;

  /**
   * 大模型
   */
  @IsString()
  @ApiProperty({ type: String, description: "大模型" })
  @Prop()
  llm!: string;

  /**
   * 驱动程序
   */
  @IsString()
  @ApiProperty({ type: String, description: "驱动程序" })
  @Prop()
  driver!: string;

  /**
   * 配置参数
   */
  @IsString()
  @ApiProperty({ type: String, description: "配置参数" })
  @Prop()
  parameter!: string;

  /**
   * 敏感数据
   */
  @IsString()
  @ApiProperty({
    type: String,
    writeOnly: true,
    description: "敏感数据",
  })
  @Prop({
    type: String,
    select: false,
  })
  secrets!: string;
}
