import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RestrictUserRolesDto {
  @IsNotEmpty()
  @IsString({ each: true })
  roles: string[];

  @IsOptional()
  @IsString({ each: true })
  retainRoleRegexes?: string[];
}
