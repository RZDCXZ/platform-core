import { IsMongoId, IsNotEmpty } from "class-validator";

export class RebuildAccessPoliciesDto {
  @IsNotEmpty()
  @IsMongoId()
  uid: string;
}
