import { Type } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';

export class GenerateDeviceLogBackupsDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  deadline?: Date;
}
