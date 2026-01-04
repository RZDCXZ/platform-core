import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { BaseDeleteDto } from "src/common/base-delete.dto";

import { CreateProjectDto } from "./dto/create-project.dto";
import { ListProjectQuery } from "./dto/list-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project } from "./entities/project.entity";
import { ProjectService } from "./project.service";

@ApiTags("project")
@ApiBearerAuth()
@Controller("projects")
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  /**
   * Create project
   */
  @ApiOperation({ operationId: "createProject" })
  @ApiCreatedResponse({
    description: "Create project.",
    type: Project,
  })
  @Post()
  async create(@Body() createDto: CreateProjectDto) {
    return await this.projectService.create(createDto);
  }

  /**
   * List projects
   */
  @ApiOperation({ operationId: "listProject" })
  @ApiOkResponse({
    description: "List projects.",
    type: [Project],
  })
  @Get()
  async list(@Query() query: ListProjectQuery, @Res() res: Response) {
    const data = await this.projectService.list(query);

    if (query._count) {
      const count = await this.projectService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
  }

  /**
   * Find project by id
   */
  @ApiOperation({ operationId: "getProject" })
  @ApiOkResponse({
    description: "Get project by id.",
    type: Project,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    return await this.projectService.getByIdOrProjectKey(searchCriteria);
  }

  /**
   * Update project
   */
  @ApiOperation({ operationId: "updateProject" })
  @ApiOkResponse({
    description: "Update project.",
    type: Project,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateProjectDto,
  ) {
    return await this.projectService.updateByIdOrProjectKey(
      searchCriteria,
      updateDto,
    );
  }

  /**
   * Delete project
   */
  @ApiOperation({ operationId: "deleteProject" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(
    @Param("searchCriteria") searchCriteria: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.projectService.deleteByIdOrProjectKey(searchCriteria, dto);
  }

  /**
   * restore project
   */
  @ApiOperation({ operationId: "restoreProject" })
  @ApiOkResponse({
    description: "Restore project.",
    type: Project,
  })
  @Post(":searchCriteria/@restore")
  async restore(@Param("searchCriteria") searchCriteria: string) {
    return this.projectService.restoreByIdOrProjectKey(searchCriteria);
  }
}
