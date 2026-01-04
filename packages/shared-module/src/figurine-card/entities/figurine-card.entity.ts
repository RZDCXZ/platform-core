import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { MongoBaseDocWithSoftDelete } from "../../common/mongo/mongo.entity";

export class FigurineCardBaseDoc extends MongoBaseDocWithSoftDelete {
  /**
   * code 唯一键
   */
  @ApiProperty({
    type: String,
    description: "code",
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  code!: string;

  /**
   * 使用时间
   */
  @ApiProperty({
    type: Date,
    description: "使用时间",
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  useAt?: Date;

  /**
   * 使用者ID
   */
  @ApiProperty({
    type: String,
    description: "使用者ID",
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  @Prop()
  useBy?: string;

  /**
   * 生成记录ID
   */
  @ApiProperty({
    type: String,
    description: "生成记录ID",
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  @Prop()
  genRecordId?: string;

  /**
   * UFT ID
   */
  @ApiProperty({
    type: String,
    description: "UFT ID",
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  @Prop()
  uftId?: string;
}
