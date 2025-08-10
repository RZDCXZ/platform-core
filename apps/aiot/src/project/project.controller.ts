import * as crypto from "crypto";

import {
  deleteSession,
  deleteUser,
  listSessions,
  listUsers,
  refreshSession,
  SessionWithToken,
} from "@haivivi/auth-sdk-ts-fetch";
import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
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
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import dayjs from "@repo/ts-utils/dayjs";
import { lodash } from "@repo/ts-utils/lodash";
import { Request, Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import {
  Agent,
  AgentService,
  AgentState,
  CreateAgentDto,
  ListAgentQuery,
  UpdateAgentDto,
} from "src/agent";

import { settings } from "src/config";
import {
  CreateGearDto,
  Gear,
  GearService,
  GearSignToken,
  GetGearByEidDto,
  ListGearsQuery,
  UpdateGearDto,
} from "src/gear";
import { CountGearsQuery } from "src/gear/dto/count-gears.dto";
import { GearCountByScopeResult } from "src/gear/entities/gear-count-by-scope-result.entity";
import { GearCountResult } from "src/gear/entities/gear-count-result.entity";
import { GearStateResult } from "src/gear/entities/gear-state-result.entity";

import { errCodes } from "src/common";
import { GetGearBySnDto } from "src/gear/dto/get-gear-by-sn.dto";
import { CreateProjectDto } from "./dto/create-project.dto";
import { ListProjectsQuery } from "./dto/list-projects.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import {
  VerifySignatureDto,
  VerifySignatureRes,
} from "./dto/verify-signature.dto";
import { Project } from "./entities/project.entity";
import { ProjectService } from "./project.service";

@ApiTags("projects")
@ApiBearerAuth()
@Controller("projects")
export class ProjectController {
  constructor(
    private readonly projectService: ProjectService,
    private readonly gearService: GearService,
    private readonly agentService: AgentService,
  ) {}

  /**
   * create project
   */
  @ApiOperation({ operationId: "createProject" })
  @ApiCreatedResponse({
    description: "The project has been successfully created.",
    type: Project,
  })
  @Post()
  create(@Req() req: RequestWithPassport, @Body() createDto: CreateProjectDto) {
    const uid = req.user.subject;
    return this.projectService.create(uid, createDto);
  }

  /**
   * upsert project
   */
  @ApiOperation({ operationId: "upsertProject" })
  @ApiCreatedResponse({
    description: "The project has been successfully upserted.",
    type: Project,
  })
  @Put()
  upsert(
    @Req() req: RequestWithPassport,
    @Body() dto: CreateProjectDto,
  ): Promise<Project> {
    const uid = req.user.subject;
    return this.projectService.upsert(uid, dto);
  }

  /**
   * List projects
   */
  @ApiOperation({ operationId: "listProjects" })
  @ApiOkResponse({
    description: "A paged array of projects.",
    type: [Project],
  })
  @Get()
  async list(@Query() query: ListProjectsQuery, @Res() res: Response) {
    const data = await this.projectService.list(query);

    if (query._count) {
      const count = await this.projectService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find project
   */
  @ApiOperation({ operationId: "getProject" })
  @ApiOkResponse({
    description: "The project with expected key or id.",
    type: Project,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Get(":projectSearchCriteria")
  async get(@Req() req: Request) {
    return lodash.get(req, "state.project");
  }

  /**
   * Update project
   */
  @ApiOperation({ operationId: "updateProject" })
  @ApiOkResponse({
    description: "The project updated with expected key or id.",
    type: Project,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Patch(":projectSearchCriteria")
  async update(@Req() req: Request, @Body() updateDto: UpdateProjectDto) {
    const projectId = lodash.get(req, "state.project.id");
    return this.projectService.update(projectId, updateDto);
  }

  /**
   * Delete project
   */
  @ApiOperation({ operationId: "deleteProject" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Delete(":projectSearchCriteria")
  async delete(@Req() req: Request) {
    const projectId = lodash.get(req, "state.project.id");
    await this.projectService.delete(projectId);
  }

  /**
   * create gear with project
   */
  @ApiOperation({ operationId: "createProjectGear" })
  @ApiCreatedResponse({
    description: "The gear with project has been successfully created.",
    type: Gear,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Post(":projectSearchCriteria/gears")
  async createGear(@Req() req: Request, @Body() createDto: CreateGearDto) {
    const project = lodash.get(req, "state.project") as Project;
    const createBy = lodash.get(req, "user.subject");
    const gear = await this.gearService.create(project.id, createBy, createDto);
    await this.projectService.resetSession(gear, project);
    return gear;
  }

  /**
   * List gears with project
   */
  @ApiOperation({ operationId: "listProjectGears" })
  @ApiOkResponse({
    description: "A paged array of gears with project.",
    type: [Gear],
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Get(":projectSearchCriteria/gears")
  async listGears(
    @Req() req: Request,
    @Query() query: ListGearsQuery,
    @Res() res: Response,
  ) {
    const projectId = lodash.get(req, "state.project.id");
    const data = await this.gearService.list(projectId, query);

    if (query._count) {
      const count = await this.gearService.count(projectId, query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Count gears with project
   */
  @ApiOperation({ operationId: "countProjectGears" })
  @ApiOkResponse({
    description: "A count result of gears with project.",
    type: GearCountResult,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Get(":projectSearchCriteria/@countGears")
  async countGears(@Req() req: Request, @Query() query: CountGearsQuery) {
    const projectId = lodash.get(req, "state.project.id");
    const count = await this.gearService.count(projectId, query);

    return {
      count,
    };
  }

  /**
   * Count gears grouped by userScope within a project
   */
  @ApiOperation({ operationId: "countProjectGearsByScope" })
  @ApiOkResponse({
    description: "A list of gear counts grouped by userScope.",
    type: [GearCountByScopeResult],
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Get(":projectSearchCriteria/@countGearsByScope")
  async countGearsByScope(
    @Req() req: Request,
    @Query() query: CountGearsQuery,
  ): Promise<GearCountByScopeResult[]> {
    const projectId = lodash.get(req, "state.project.id");
    return this.gearService.countGearsByScope(projectId, query);
  }

  /**
   * Find gear with project by id
   */
  @ApiOperation({ operationId: "getProjectGear" })
  @ApiOkResponse({
    description: "The gear with search criteria.",
    type: Gear,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @Get(":projectSearchCriteria/gears/:gearSearchCriteria")
  getGear(@Req() req: Request) {
    return lodash.get(req, "state.gear");
  }

  /**
   * Update gear with project by id
   */
  @ApiOperation({ operationId: "updateProjectGear" })
  @ApiOkResponse({
    description: "The gear with project updated.",
    type: Gear,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @Patch(":projectSearchCriteria/gears/:gearSearchCriteria")
  async updateGear(@Req() req: Request, @Body() updateDto: UpdateGearDto) {
    const project = lodash.get(req, "state.project") as Project;
    const oldGear = lodash.get(req, "state.gear") as Gear;
    const { eid, sn } = updateDto;
    const gear = await this.gearService.update(oldGear.id, updateDto);
    if ((eid && eid !== oldGear.eid) || (sn && sn !== oldGear.sn)) {
      await this.projectService.resetSession(gear, project);
    }
    return gear;
  }

  /**
   * Delete gear with project
   */
  @ApiOperation({ operationId: "deleteProjectGear" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @Delete(":projectSearchCriteria/gears/:gearSearchCriteria")
  async deleteGear(@Req() req: Request) {
    const gear = lodash.get(req, "state.gear") as Gear;
    await this.gearService.delete(gear.id);
    const usersRes = await listUsers({
      query: {
        username: gear.id,
        scope: [settings.init.scope.project],
        _limit: 1,
      },
    });
    for (const user of usersRes.data) {
      await deleteUser({ path: { userId: user.id } });
      const sessionRes = await listSessions({ query: { uid: user.id } });
      const sessions = sessionRes.data;
      await Promise.all(
        sessions.map(async (session) => {
          await deleteSession({ path: { sessionId: session.id } });
        }),
      );
    }
  }

  /**
   * Find gear by eid
   */
  @ApiOperation({ operationId: "getProjectGearByEid" })
  @ApiOkResponse({
    description: "The gear with expected eid.",
    type: Gear,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Post(":projectSearchCriteria/gears/@getByEid")
  async getGearByEid(@Req() req: Request, @Body() body: GetGearByEidDto) {
    const project = lodash.get(req, "state.project") as Project;
    const gearEid = body.eid;
    const gear = await this.gearService.getBySearchCriteria(
      project?.id,
      `eid:${gearEid}`,
    );
    if (!gear) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear by eid ${gearEid} not found.`,
        details: [
          {
            message: `Gear by eid ${gearEid} not found.`,
            field: "eid",
          },
        ],
      });
    }

    if (project.id !== gear.projectId) {
      throw new ForbiddenException({
        code: errCodes.FORBIDDEN,
        message: `no permission with gear by eid ${gearEid}`,
      });
    }
    return gear;
  }

  /**
   * Find gear by sn
   */
  @ApiOperation({ operationId: "getProjectGearBySn" })
  @ApiOkResponse({
    description: "The gear with expected sn.",
    type: Gear,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Post(":projectSearchCriteria/gears/@getBySn")
  async getGearBySn(@Req() req: Request, @Body() body: GetGearBySnDto) {
    const project = lodash.get(req, "state.project") as Project;
    const gearSn = body.sn;
    const gear = await this.gearService.getBySearchCriteria(
      project?.id,
      `sn:${gearSn}`,
    );
    if (!gear) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear by sn ${gearSn} not found.`,
        details: [
          {
            message: `Gear by sn ${gearSn} not found.`,
            field: "sn",
          },
        ],
      });
    }

    if (project.id !== gear.projectId) {
      throw new ForbiddenException({
        code: errCodes.FORBIDDEN,
        message: `no permission with gear by sn ${gearSn}`,
      });
    }
    return gear;
  }

  /**
   * Get gear state
   */
  @ApiOperation({ operationId: "getGearState" })
  @ApiOkResponse({
    description: "The gear state with expected gear id",
    type: GearStateResult,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @Get(":projectSearchCriteria/gears/:gearSearchCriteria/state")
  getGearState(@Req() req: Request) {
    const gear = lodash.get(req, "state.gear") as Gear;
    return this.gearService.getGearStateResult(gear.id);
  }

  /**
   * create gear sign-token
   */
  @ApiOperation({ operationId: "createGearSignToken" })
  @ApiCreatedResponse({
    description: "The gear sign token has been successfully created.",
    type: GearSignToken,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @Post(":projectSearchCriteria/gears/:gearSearchCriteria/@signToken")
  async createSignToken(@Req() req: Request) {
    const gear = lodash.get(req, "state.gear") as Gear;
    const project = lodash.get(req, "state.project") as Project;

    let session: SessionWithToken;
    try {
      const sessionRes = await refreshSession({
        body: {
          key: gear.eid,
        },
      });
      session = sessionRes.data;
    } catch (error: any) {
      if (error.status && error.status === 404) {
        await this.projectService.resetSession(gear, project);
        const sessionRes = await refreshSession({
          body: {
            key: gear.eid,
          },
        });
        session = sessionRes.data;
      } else {
        throw error;
      }
    }

    return {
      keyId: gear.id,
      key: session.key,
      token: session.token,
      expiryUnixSec: dayjs(session.tokenExpireAt).unix(),
    };
  }

  /**
   * reset gear session
   */
  @ApiOperation({ operationId: "resetSession" })
  @ApiNoContentResponse({
    description: "The gear's session has been reset.",
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":projectSearchCriteria/gears/:gearSearchCriteria/@resetSession")
  async resetSession(@Req() req: Request) {
    const gear = lodash.get(req, "state.gear") as Gear;
    const project = lodash.get(req, "state.project") as Project;
    await this.projectService.resetSession(gear, project);
  }

  /**
   * Register agent with project
   */
  @ApiOperation({ operationId: "registerProjectAgent" })
  @ApiCreatedResponse({
    description: "The agent with project has been successfully registered.",
    type: Agent,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Post(":projectSearchCriteria/agents/@register")
  registerAgent(@Req() req: Request, @Body() createDto: CreateAgentDto) {
    const projectId = lodash.get(req, "state.project.id");
    const createBy = lodash.get(req, "user.subject");
    return this.agentService.upsert(projectId, createBy, createDto);
  }

  /**
   * List agents with project
   */
  @ApiOperation({ operationId: "listProjectAgents" })
  @ApiOkResponse({
    description: "A paged array of agents with project.",
    type: [Agent],
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Get(":projectSearchCriteria/agents")
  async listAgents(
    @Req() req: Request,
    @Query() query: ListAgentQuery,
    @Res() res: Response,
  ) {
    const projectId = lodash.get(req, "state.project.id");
    const data = await this.agentService.list(projectId, query);

    if (query._count) {
      const count = await this.agentService.count(projectId, query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find agent with project by id
   */
  @ApiOperation({ operationId: "getProjectAgent" })
  @ApiOkResponse({
    description: "The agent with expected id.",
    type: Agent,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "agentId",
    type: "string",
    description: "Agent id",
  })
  @Get(":projectSearchCriteria/agents/:agentId")
  async getAgent(@Req() req: Request) {
    return lodash.get(req, "state.agent");
  }

  /**
   * Get agent state with project
   */
  @ApiOperation({ operationId: "getProjectAgentState" })
  @ApiOkResponse({
    description: "The agent state with expected id",
    type: AgentState,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Get(":projectSearchCriteria/agents/:agentId/state")
  async getAgentState(@Param("agentId") agentId: string) {
    return this.agentService.getAgentState(agentId);
  }

  /**
   * Update agent with project by id
   */
  @ApiOperation({ operationId: "updateProjectAgent" })
  @ApiOkResponse({
    description: "The agent with project updated.",
    type: Agent,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Patch(":projectSearchCriteria/agents/:agentId")
  async updateAgent(
    @Param("agentId") agentId: string,
    @Body() updateDto: UpdateAgentDto,
  ) {
    return this.agentService.update(agentId, updateDto);
  }

  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @Delete(":projectSearchCriteria/agents/:agentId")
  async deleteAgent(@Param("agentId") agentId: string) {
    return this.agentService.delete(agentId);
  }

  /**
   * Verify signature
   */
  @ApiOperation({ operationId: "verifyData" })
  @ApiOkResponse({
    description: "Verify signature by raw body",
    type: VerifySignatureRes,
  })
  @ApiParam({
    name: "projectSearchCriteria",
    type: "string",
    description: "Project search criteria",
  })
  @ApiParam({
    name: "gearSearchCriteria",
    type: "string",
    description: "Gear search criteria",
  })
  @Post(":projectSearchCriteria/gears/:gearSearchCriteria/@verifyData")
  async verifyData(@Req() req: Request, @Body() body: VerifySignatureDto) {
    const gear = lodash.get(req, "state.gear") as Gear;
    const { eid } = gear;
    const { signature, data } = body;
    const serverSignature = crypto
      .createHmac("sha256", eid)
      .update(data)
      .digest("base64");
    return {
      isValid: signature === serverSignature,
      eid,
    };
  }
}
