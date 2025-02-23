import { IsNotEmpty, IsString } from 'class-validator';

export class RestrictUserRolesDto {
  @IsNotEmpty()
  @IsString({ each: true })
  roles: string[];
}
