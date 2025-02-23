import { IsNotEmpty, IsString } from 'class-validator';

export class RestrictNamespaceRolesDto {
  @IsNotEmpty()
  @IsString({ each: true })
  roles: string[];
}
