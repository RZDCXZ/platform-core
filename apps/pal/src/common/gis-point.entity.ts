import { Prop, Schema } from '@nestjs/mongoose';
import { Type } from 'class-transformer';
import { IsNumber } from 'class-validator';

@Schema()
export class GisPoint {
  /**
   * Latitude 纬度
   */
  @IsNumber()
  @Type(() => Number)
  @Prop()
  lat: number;

  /**
   * Longitude 经度
   */
  @IsNumber()
  @Type(() => Number)
  @Prop()
  lng: number;
}
