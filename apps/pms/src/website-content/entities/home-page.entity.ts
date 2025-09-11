import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNumber, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema({ _id: false })
export class HomeHeroDoc {
  @IsOptional()
  @IsNumber()
  @Prop()
  order?: number;

  @IsOptional()
  @IsString()
  @Prop()
  bgVideoWebUrl?: string;

  @IsOptional()
  @IsString()
  @Prop()
  bgImgMobileUrl?: string;

  @IsOptional()
  @IsString()
  @Prop()
  videoUrl?: string;
}

export const HomeHeroSchema = SchemaFactory.createForClass(HomeHeroDoc);
export class HomeHero extends HomeHeroDoc {}

@Schema({ _id: false })
export class HomeFeatureDoc {
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  imageWebUrls?: string[];

  @IsOptional()
  @IsString({ each: true })
  @Prop()
  imageMobileUrls?: string[];
}

export const HomeFeatureSchema = SchemaFactory.createForClass(HomeFeatureDoc);
export class HomeFeature extends HomeFeatureDoc {}

@Schema({ _id: false })
export class HomeAppDoc {
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  imageWebUrls?: string[];

  @IsOptional()
  @IsString({ each: true })
  @Prop()
  imageMobileUrls?: string[];
}
export const HomeAppSchema = SchemaFactory.createForClass(HomeAppDoc);
export class HomeApp extends HomeAppDoc {}

@Schema({ _id: false })
export class HomeCommentDoc {
  @IsOptional()
  @IsString()
  @Prop()
  type?: string;

  @IsOptional()
  @IsString()
  @Prop()
  name?: string;

  @IsOptional()
  @IsString()
  @Prop()
  content?: string;

  @IsOptional()
  @IsString()
  @Prop()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  @Prop({ default: false })
  imageCircle?: boolean;
}
export const HomeCommentSchema = SchemaFactory.createForClass(HomeCommentDoc);
export class HomeComment extends HomeCommentDoc {}

@Schema()
export class HomePageDoc extends BaseWebsiteContentDoc {
  @IsOptional()
  @IsArray()
  @Type(() => HomeHero)
  @Prop({ type: [HomeHeroSchema] })
  hero?: HomeHero[];

  @IsOptional()
  @Type(() => HomeFeature)
  @Prop({ type: HomeFeatureSchema })
  feature?: HomeFeature;

  @IsOptional()
  @Type(() => HomeApp)
  @Prop({ type: HomeAppSchema })
  app?: HomeApp;

  @IsOptional()
  @IsArray()
  @Prop({ type: [HomeCommentSchema] })
  comments?: HomeComment[];
}
export const HomePageSchema = helper(SchemaFactory.createForClass(HomePageDoc));
export class HomePage extends IntersectionType(HomePageDoc, MongoEntity) {}
export type HomePageDocument = HomePage & Document;
