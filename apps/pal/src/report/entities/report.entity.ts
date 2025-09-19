import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { ReportStatus } from "@repo/shared-module/report/entities/enums";
import { ReportBaseDoc } from "@repo/shared-module/report/entities/report.entity";
import { IsMongoId, IsNotEmpty } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { VirtualDevice } from "src/virtual-device";

@Schema()
@SortFields(["startAt"])
export class ReportDoc extends ReportBaseDoc {
  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  virtualDevice!: VirtualDevice;
}

export const ReportSchema = helper(SchemaFactory.createForClass(ReportDoc));
export class Report extends IntersectionType(ReportDoc, MongoEntity) {}
export type ReportDocument = ReportDoc & Document;

export { ReportStatus };

// auto populate
ReportSchema.plugin(autopopulate);

ReportSchema.index(
  {
    virtualDevice: 1,
    startAt: 1,
    endAt: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      startAt: { $exists: true },
      endAt: { $exists: true },
    },
  },
);
