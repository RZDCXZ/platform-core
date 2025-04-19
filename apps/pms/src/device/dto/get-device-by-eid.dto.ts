import { IsNotEmpty, IsString } from "class-validator";

export class GetDeviceByEid {
  @IsNotEmpty()
  @IsString()
  eid: string;
}
