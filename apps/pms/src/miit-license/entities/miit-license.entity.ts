import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

@Schema()
@SortFields(["createAt", "updateAt"])
export class MIITLicenseDoc extends MongoBaseDoc {
  /**
   * IMEI (International Mobile Equipment Identity) unique identifier for mobile communication device
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description:
      "IMEI (International Mobile Equipment Identity) unique identifier for mobile communication device",
    example: "867322040001234",
  })
  @Prop({
    unique: true,
  })
  imei: string;

  /**
   * MIIT license number
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: "MIIT license number",
    example: "02-A123-201234",
  })
  @Prop({
    unique: true,
  })
  licenseNumber: string;

  /**
   * Device model
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: "Device model",
    example: "HV-100A",
  })
  @Prop()
  model: string;
}

export class MIITLicense extends IntersectionType(
  MIITLicenseDoc,
  MongoEntity,
) {}
export type MIITLicenseDocument = MIITLicense & Document;

export const MIITLicenseSchema = helper(
  SchemaFactory.createForClass(MIITLicenseDoc),
);
