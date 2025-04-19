import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { ProjectDoc } from "../entities/project.entity";

import { CreateProjectDto } from "./create-project.dto";

export class UpdateProjectDto extends IntersectionType(
  PartialType(CreateProjectDto),
  PickType(ProjectDoc, ["updateBy"]),
) {}
