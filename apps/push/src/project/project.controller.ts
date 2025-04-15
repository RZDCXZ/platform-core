import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { errCodes } from 'src/common';
import { BaseDeleteDto } from 'src/common/base-delete.dto';

import { CreateProjectDto } from './dto/create-project.dto';
import { ListProjectQuery } from './dto/list-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from './entities/project.entity';
import { ProjectService } from './project.service';

@ApiTags('project')
@ApiBearerAuth()
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  /**
   * Create project
   */
  @ApiOperation({ operationId: 'createProject' })
  @ApiCreatedResponse({
    description: 'Create project.',
    type: Project,
  })
  @Post()
  async create(@Body() createDto: CreateProjectDto) {
    const project = await this.projectService.create(createDto);
    return project;
  }

  /**
   * List projects
   */
  @ApiOperation({ operationId: 'listProjects' })
  @ApiOkResponse({
    description: 'List projects.',
    type: [Project],
  })
  @Get()
  async list(@Query() query: ListProjectQuery, @Res() res: Response) {
    const count = await this.projectService.count(query);
    const data = await this.projectService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find project by id
   */
  @ApiOperation({ operationId: 'getProject' })
  @ApiOkResponse({
    description: 'Get project by id.',
    type: Project,
  })
  @Get(':searchCriteria')
  async get(@Param('searchCriteria') searchCriteria: string) {
    const project = await this.projectService.get(searchCriteria);
    if (!project)
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `project ${searchCriteria} not found.`,
        details: [
          {
            field: 'searchCriteria',
            message: `project ${searchCriteria} not found.`,
          },
        ],
      });
    return project;
  }

  /**
   * Update project
   */
  @ApiOperation({ operationId: 'updateProject' })
  @ApiOkResponse({
    description: 'Update project.',
    type: Project,
  })
  @Patch(':projectId')
  async update(
    @Param('projectId') projectId: string,
    @Body() updateDto: UpdateProjectDto,
  ) {
    const project = await this.projectService.update(projectId, updateDto);
    if (!project)
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `project ${projectId} not found.`,
        details: [
          {
            field: 'projectId',
            message: `project ${projectId} not found.`,
          },
        ],
      });
    return project;
  }

  /**
   * Delete project
   */
  @ApiOperation({ operationId: 'deleteProject' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':projectId')
  async delete(
    @Param('projectId') projectId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.projectService.delete(projectId, deleteDto);
  }

  /**
   * restore project
   */
  @ApiOperation({ operationId: 'restoreProject' })
  @ApiOkResponse({
    description: 'Restore project.',
    type: Project,
  })
  @Post(':projectId/restore')
  async restore(@Param('projectId') projectId: string) {
    return this.projectService.restore(projectId);
  }
}
