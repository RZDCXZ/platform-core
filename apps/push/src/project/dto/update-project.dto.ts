import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateProjectDto } from "./create-project.dto";
import { ProjectDoc } from "../entities/project.entity";

export class UpdateProjectDto extends IntersectionType(
  PartialType(CreateProjectDto),
  PickType(ProjectDoc, ["updateBy"]),
) {}
