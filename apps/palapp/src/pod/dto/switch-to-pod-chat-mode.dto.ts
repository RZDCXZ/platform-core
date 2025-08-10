import { IsMongoId, IsNotEmpty } from "class-validator";

export class PalAppSwitchToPodChatModeDto {
  /**
   * 泡泡屋 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  podId: string;
}
