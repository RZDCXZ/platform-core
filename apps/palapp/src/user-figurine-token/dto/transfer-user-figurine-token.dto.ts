import { IsNotEmpty, IsString } from "class-validator";

export class PalAppTransferUserFigurineTokenDto {
  @IsNotEmpty()
  @IsString()
  palId: string;
}
