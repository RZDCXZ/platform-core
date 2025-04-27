import { IsNotEmpty, IsString } from "class-validator";

export class GearSettings {
  /**
   * Gear settings
   */
  @IsNotEmpty()
  @IsString()
  data: string;
}
