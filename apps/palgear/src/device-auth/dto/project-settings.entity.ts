import { IsNotEmpty, IsString } from "class-validator";

export class ProjectSettings {
  /**
   * Project settings
   */
  @IsNotEmpty()
  @IsString()
  data: string;
}
