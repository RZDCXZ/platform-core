import { Prop } from "@nestjs/mongoose";
import { IsNotEmpty, IsString } from "class-validator";

import { CreateRecipientDto } from "./create-recipient.dto";

export class UpsertRecipientDto extends CreateRecipientDto {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  userId!: string;
}
