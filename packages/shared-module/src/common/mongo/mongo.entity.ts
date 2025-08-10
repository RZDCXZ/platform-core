import { Prop } from "@nestjs/mongoose";
import { ApiProperty, ApiHideProperty } from "@nestjs/swagger";
import { IsDate, IsOptional, IsString } from "class-validator";

export class MongoEntity {
  /**
   * Entity id
   */
  @ApiProperty({
    description: "Entity id",
  })
  id!: string;

  /**
   * Entity created at when
   */
  @ApiProperty({
    description: "Entity created at when",
    type: Date,
    required: false,
  })
  createAt?: Date;

  /**
   * Entity updated at when
   */
  @ApiProperty({
    description: "Entity updated at when",
    type: Date,
    required: false,
  })
  updateAt?: Date;

  /**
   * Entity created by who
   */
  @ApiProperty({
    description: "Entity created by who",
    required: false,
  })
  createBy?: string;

  /**
   * Entity updated by who
   */
  @ApiProperty({
    description: "Entity updated by who",
    required: false,
  })
  updateBy?: string;
}

export class MongoEntityWithSoftDelete extends MongoEntity {
  /**
   * Entity deleted at when
   */
  @ApiProperty({
    description: "Entity deleted at when",
    type: Date,
    required: false,
  })
  deleteAt?: Date;

  /**
   * Entity deleted by who
   */
  @ApiProperty({
    description: "Entity deleted by who",
    required: false,
  })
  deleteBy?: string;
}

export class MongoBaseDoc {
  /**
   * Entity created by who
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiHideProperty()
  createBy?: string;

  /**
   * Entity updated by who
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiHideProperty()
  updateBy?: string;
}

export class MongoBaseDocWithSoftDelete extends MongoBaseDoc {
  /**
   * Entity deleted at when
   */
  @IsOptional()
  @IsDate()
  @Prop()
  @ApiHideProperty()
  deleteAt?: Date;

  /**
   * Entity deleted by who
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiHideProperty()
  deleteBy?: string;
}
