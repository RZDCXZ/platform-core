import { IsNotEmpty, IsString } from "class-validator";

export class GetDeviceBySn {
  @IsNotEmpty()
  @IsString()
  sn: string;
}
