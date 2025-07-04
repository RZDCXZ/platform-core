import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";
import { Provider } from "src/provider/entities/provider.entity";

@Schema({ collection: "push_smssignatures" })
export class SMSSignatureDoc extends MongoBaseDoc {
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
   * 提供商
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Provider",
    autopopulate: true,
  })
  provider!: Provider;

  /**
   * 短信签名名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 提供商侧的签名ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  signatureId!: string;

  /**
   * 短信签名描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description!: string;
}

export const SMSSignatureSchema = helper(
  SchemaFactory.createForClass(SMSSignatureDoc),
);

SMSSignatureSchema.index(
  {
    project: 1,
    name: 1,
  },
  {
    unique: true,
  },
);

export class SMSSignature extends IntersectionType(
  SMSSignatureDoc,
  MongoEntity,
) {}
export type SMSSignatureDocument = SMSSignature & Document;
SMSSignatureSchema.plugin(autopopulate);
