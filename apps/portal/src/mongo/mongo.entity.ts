import { Prop } from "@nestjs/mongoose";
import { ApiHideProperty } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class MongoEntity {
  /**
   * Entity id
   */
  id!: string;

  /**
   * Entity created at when
   */
  createAt?: Date;

  /**
   * Entity updated at when
   */
  updateAt?: Date;

  /**
   * Entity created by who
   */
  createBy?: string;

  /**
   * Entity updated by who
   */
  updateBy?: string;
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
