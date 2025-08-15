import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import {
  ApiHideProperty,
  ApiProperty,
  IntersectionType,
  OmitType,
} from "@nestjs/swagger";
import { UserBaseDoc } from "@repo/shared-module/user/entities/user.entity";
import {
  aesDecrypt,
  aesEncrypt,
  createHash,
  validateHash,
} from "@repo/ts-utils/crypt";
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { settings } from "src/config";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

type CheckPassword = (pwd: string) => Promise<boolean>;

/**
 * 身份认证类型
 */
export enum IdentityType {
  /**
   * ID
   */
  ID = "ID",
}

@Schema({ _id: false })
export class Identity {
  /**
   * 真实姓名
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  /**
   * 认证类型
   */
  @IsOptional()
  @IsEnum(IdentityType)
  @ApiProperty({
    enum: IdentityType,
    enumName: "IdentityType",
  })
  @Prop()
  type?: IdentityType;

  /**
   * 认证时间
   */
  @IsOptional()
  @IsDate()
  @Prop()
  verifyAt?: Date;

  /**
   * 是否认证通过
   */
  @IsBoolean()
  @Prop()
  verified: boolean;
}

export type UserHiddenField = "password";

@Schema()
export class UserDoc extends UserBaseDoc {
  /**
   * 加密后的手机号,不对外暴露
   */
  @IsOptional()
  @IsString()
  @Prop({ type: String })
  phoneEncrypted?: string;

  @ApiHideProperty()
  checkPassword?: CheckPassword;

  /*
   * 实名认证
   */
  @IsOptional()
  @Prop({
    type: Identity,
    default: { verified: false },
  })
  identity?: Identity;
}

export const UserSchema = helper(SchemaFactory.createForClass(UserDoc));
export class User extends OmitType(IntersectionType(UserDoc, MongoEntity), [
  "_password",
] as const) {}
export type UserDocument = User & Document;

UserSchema.virtual("password").set(function (pwd: string) {
  this._password = createHash(pwd);
  this.hasPassword = true;
});

UserSchema.methods.checkPassword = async function (
  pwd: string,
): Promise<boolean> {
  return this._password && validateHash(this._password, pwd);
};

UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.phone = obj.phoneEncrypted
    ? aesDecrypt(
        obj.phoneEncrypted,
        settings.crypto.secret,
        settings.crypto.salt,
      )
    : undefined;
  delete obj._password;
  delete obj.phoneEncrypted;
  return obj;
};

UserSchema.index(
  {
    scope: 1,
    username: 1,
  },
  {
    unique: true,
    partialFilterExpression: { username: { $type: "string" } },
  },
);
UserSchema.index(
  {
    scope: 1,
    phoneEncrypted: 1,
    dialingPrefix: 1,
  },
  {
    unique: true,
    partialFilterExpression: { phoneEncrypted: { $type: "string" } },
  },
);
UserSchema.index(
  {
    scope: 1,
    email: 1,
  },
  {
    unique: true,
    partialFilterExpression: { email: { $type: "string" } },
  },
);

UserSchema.virtual("phone").set(function (phone: string) {
  this.phoneEncrypted = phone
    ? aesEncrypt(phone, settings.crypto.secret, settings.crypto.salt)
    : phone === undefined
      ? undefined
      : "";
  return phone;
});

UserSchema.virtual("phone").get(function () {
  if (this.phoneEncrypted) {
    return aesDecrypt(
      this.phoneEncrypted as string,
      settings.crypto.secret,
      settings.crypto.salt,
    );
  }
  return undefined;
});
