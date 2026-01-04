import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

import { MongoBaseDoc } from "../../common/mongo/mongo.entity";

export class FirmwareBaseDoc extends MongoBaseDoc {
  /**
   * 构建源 示例:h200-s3
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "构建源 示例:h200-s3",
    type: String,
  })
  depot!: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "描述",
    type: String,
    required: false,
  })
  description?: string;

  /**
   * 版本 示例:296_zh
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "版本 示例:296_zh",
    type: String,
  })
  version!: string;

  /**
   * 图片 MD5
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "图片 MD5",
    type: String,
  })
  imageMD5!: string;

  /**
   * 数据文件 MD5
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "数据文件 MD5",
    type: String,
  })
  dataFileMD5!: string;

  /**
   * 图片地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "图片地址",
    type: String,
  })
  imageUrl!: string;

  /**
   * 数据文件地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "数据文件地址",
    type: String,
  })
  dataFileUrl!: string;

  /**
   * 附加信息1地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息1地址",
    type: String,
    required: false,
  })
  ext1Url?: string;

  /**
   * 附加信息1 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息1 MD5",
    type: String,
    required: false,
  })
  ext1Md5?: string;

  /**
   * 附加信息2地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息2地址",
    type: String,
    required: false,
  })
  ext2Url?: string;

  /**
   * 附加信息2 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息2 MD5",
    type: String,
    required: false,
  })
  ext2Md5?: string;

  /**
   * 附加信息3地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息3地址",
    type: String,
    required: false,
  })
  ext3Url?: string;

  /**
   * 附加信息3 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息3 MD5",
    type: String,
    required: false,
  })
  ext3Md5?: string;

  /**
   * 附加信息4地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息4地址",
    type: String,
    required: false,
  })
  ext4Url?: string;

  /**
   * 附加信息4 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息4 MD5",
    type: String,
    required: false,
  })
  ext4Md5?: string;

  /**
   * 附加信息5地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息5地址",
    type: String,
    required: false,
  })
  ext5Url?: string;

  /**
   * 附加信息5 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息5 MD5",
    type: String,
    required: false,
  })
  ext5Md5?: string;

  /**
   * 附加信息6地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息6地址",
    type: String,
    required: false,
  })
  ext6Url?: string;

  /**
   * 附加信息6 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息6 MD5",
    type: String,
    required: false,
  })
  ext6Md5?: string;

  /**
   * 附加信息7地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息7地址",
    type: String,
    required: false,
  })
  ext7Url?: string;

  /**
   * 附加信息7 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息7 MD5",
    type: String,
    required: false,
  })
  ext7Md5?: string;

  /**
   * 附加信息8地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息8地址",
    type: String,
    required: false,
  })
  ext8Url?: string;

  /**
   * 附加信息8 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息8 MD5",
    type: String,
    required: false,
  })
  ext8Md5?: string;

  /**
   * 附加信息9地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息9地址",
    type: String,
    required: false,
  })
  ext9Url?: string;

  /**
   * 附加信息9 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息9 MD5",
    type: String,
    required: false,
  })
  ext9Md5?: string;

  /**
   * 附加信息10地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息10地址",
    type: String,
    required: false,
  })
  ext10Url?: string;

  /**
   * 附加信息10 MD5
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    description: "附加信息10 MD5",
    type: String,
    required: false,
  })
  ext10Md5?: string;
}
