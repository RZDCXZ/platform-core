import { PartialType } from '@nestjs/swagger';

import { CreateDgcGenRecordDto } from './create-dgc-gen-record.dto';

export class UpdateDgcGenRecordDto extends PartialType(CreateDgcGenRecordDto) {}
