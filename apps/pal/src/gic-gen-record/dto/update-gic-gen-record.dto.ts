import { PartialType } from "@nestjs/swagger";

import { CreateGicGenRecordDto } from "./create-gic-gen-record.dto";

export class UpdateGicGenRecordDto extends PartialType(CreateGicGenRecordDto) {}
