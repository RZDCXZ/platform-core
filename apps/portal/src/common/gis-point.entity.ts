import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class GisPoint {
  /**
   * Latitude 纬度
   */
  @Prop()
  lat: number = 0;

  /**
   * Longitude 经度
   */
  @Prop()
  lng: number = 0;
}
