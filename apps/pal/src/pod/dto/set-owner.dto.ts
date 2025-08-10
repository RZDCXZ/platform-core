import { IsMongoId, IsNotEmpty } from "class-validator";
export class SetOwnerDto {
  /**
   * 新的拥有者 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  ownerId: string;
}
