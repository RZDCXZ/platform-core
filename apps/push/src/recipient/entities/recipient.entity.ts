import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { aesDecrypt, aesEncrypt } from "@repo/ts-utils/crypt";
import {
  IsEmail,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { settings } from "src/config";
import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

@Schema({ collection: "push_recipients" })
export class RecipientDoc extends MongoBaseDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  userId!: string;

  /**
   * 项目
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Project",
    autopopulate: true,
  })
  project!: Project;

  /**
   * 电子邮箱
   */
  @IsOptional()
  @IsEmail()
  @Prop()
  email?: string;

  /**
   * 手机号码
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "手机号",
    required: false,
  })
  phone?: string;

  /**
   * 手机号码(加密后)
   */
  @IsOptional()
  @IsString()
  @Prop({ type: String })
  phoneEncrypted?: string;

  /**
   * 语言
   */
  @IsOptional()
  @Prop()
  lang?: string[];
}

export const RecipientSchema = helper(
  SchemaFactory.createForClass(RecipientDoc),
);

export class Recipient extends OmitType(
  IntersectionType(RecipientDoc, MongoEntity),
  ["phoneEncrypted"] as const,
) {}
export type RecipientDocument = Recipient & Document;

RecipientSchema.plugin(autopopulate);

RecipientSchema.virtual("phone").set(function (phone: string) {
  this.phoneEncrypted = phone
    ? aesEncrypt(phone, settings.crypto.secret, settings.crypto.salt)
    : phone === undefined
      ? undefined
      : "";
  return phone;
});

RecipientSchema.virtual("phone").get(function () {
  if (this.phoneEncrypted) {
    return aesDecrypt(
      this.phoneEncrypted as string,
      settings.crypto.secret,
      settings.crypto.salt,
    );
  }
  return undefined;
});

RecipientSchema.index(
  {
    project: 1,
    userId: 1,
  },
  {
    unique: true,
  },
);

RecipientSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.phone = obj.phoneEncrypted
    ? aesDecrypt(
        obj.phoneEncrypted,
        settings.crypto.secret,
        settings.crypto.salt,
      )
    : undefined;
  delete obj.phoneEncrypted;
  return obj;
};
