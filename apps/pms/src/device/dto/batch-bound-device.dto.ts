import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class BatchBoundDeviceDto {
  @IsNotEmpty()
  @IsUrl()
  fileUrl: string;

  @IsOptional()
  @IsString()
  notes?: string; // 新增备注字段
}
