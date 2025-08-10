import { IsNotEmpty, IsString } from "class-validator";

export class PalAppUpdatePodMemberAliasDto {
  /**
   * 成员别名
   */
  @IsNotEmpty()
  @IsString()
  alias!: string;
}
