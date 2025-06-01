import { IsNotEmpty, IsString } from "class-validator";

export class TransferUserFigurineTokenDto {
  @IsNotEmpty()
  @IsString()
  palId: string;
}
