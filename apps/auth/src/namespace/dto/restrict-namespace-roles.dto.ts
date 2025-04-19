import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class RestrictNamespaceRolesDto {
  @IsNotEmpty()
  @IsString({ each: true })
  roles: string[];

  @IsOptional()
  @IsString({ each: true })
  retainRoleRegexes?: string[];
}
