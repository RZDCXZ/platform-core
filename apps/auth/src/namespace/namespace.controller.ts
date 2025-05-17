import {
  Body,
  Controller,
  Delete,
  forwardRef,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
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
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { lodash } from "@repo/ts-utils/lodash";
import { Request, Response } from "express";

import { errCodes } from "src/common";
import { UserService } from "src/user";

import { CountNamespaceDto } from "./dto/count-namespace.dto";
import { CreateNamespaceDto } from "./dto/create-namespace.dto";
import { ListNamespaceQuery } from "./dto/list-namespace.dto";
import { ListScopeQuery } from "./dto/list-scope.dto";
import { RestrictNamespaceRolesDto } from "./dto/restrict-namespace-roles.dto";
import { UpdateNamespaceDto } from "./dto/update-namespace.dto";
import { NamespaceCountResult } from "./entities/namespace-count.result.entity";
import { Namespace } from "./entities/namespace.entity";
import { NamespaceService } from "./namespace.service";

@ApiTags("namespace")
@ApiBearerAuth()
@Controller()
export class NamespaceController {
  constructor(
    private readonly namespaceService: NamespaceService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  /**
   * Create namespace
   * Role required: NS_MANAGER
   */
  @ApiOperation({ operationId: "createNamespace" })
  @ApiCreatedResponse({
    description: "The namespace has been successfully created.",
    type: Namespace,
  })
  @Post("namespaces")
  async create(@Body() createDto: CreateNamespaceDto) {
    const { parent } = createDto;
    if (parent) {
      const parentNs = await this.namespaceService.getByFullPath(parent);
      if (!parentNs) {
        throw new NotFoundException({
          code: errCodes.NAMESPACE_NOT_FOUND,
          message: `Namespace ${parent} not found.`,
          details: [
            {
              message: `Namespace ${parent} not found.`,
              field: "parent",
            },
          ],
        });
      }
    }
    return await this.namespaceService.create(createDto);
  }

  /**
   * List namespaces
   * Role required: NS_MANAGER
   */
  @ApiOperation({ operationId: "listNamespaces" })
  @ApiOkResponse({
    description: "A paged array of namespaces.",
    type: [Namespace],
  })
  @Get("namespaces")
  async list(
    @Req() req: Request,
    @Query() query: ListNamespaceQuery,
    @Res() res: Response,
  ) {
    const data = await this.namespaceService.list(query);

    if (query._count) {
      const count = await this.namespaceService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * count namespaces
   */
  @ApiOperation({ operationId: "countNamespaces" })
  @ApiOkResponse({
    description: "The total number of namespaces",
    type: NamespaceCountResult,
  })
  @Get("namespaces/@count")
  async countNamespaces(@Query() query: CountNamespaceDto) {
    const count = await this.namespaceService.count(query);
    return { count };
  }

  /**
   * Find namespace by
   * Role required: NS_MANAGER
   */
  @ApiOperation({ operationId: "getNamespace" })
  @ApiOkResponse({
    description: "The namespace with expected id or ns.",
    type: Namespace,
  })
  @ApiParam({
    name: "namespaceIdOrNs",
    type: "string",
    description: "Namespace id or ns, should encodeURIComponent",
  })
  @Get("namespaces/:namespaceIdOrNs")
  async get(@Req() request: Request) {
    return lodash.get(request, "state.namespace");
  }

  /**
   * Update namespace
   * Role required: NS_MANAGER
   */
  @ApiOperation({ operationId: "updateNamespace" })
  @ApiOkResponse({
    description: "The namespace updated.",
    type: Namespace,
  })
  @Patch("namespaces/:namespaceId")
  async update(
    @Param("namespaceId") namespaceId: string,
    @Body() updateDto: UpdateNamespaceDto,
  ) {
    return await this.namespaceService.update(namespaceId, updateDto);
  }

  /**
   * Delete namespace
   * Role required: NS_MANAGER
   */
  @ApiOperation({ operationId: "deleteNamespace" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("namespaces/:namespaceId")
  async delete(@Param("namespaceId") namespaceId: string) {
    await this.namespaceService.delete(namespaceId);
  }

  /**
   * List namespaces scopes
   * Role required: AUTH_MANAGER
   */
  @ApiOperation({ operationId: "listScopes" })
  @ApiOkResponse({
    description: "A paged array of namespace scopes.",
    type: [Namespace],
  })
  @Get("scopes")
  async listScopes(@Query() query: ListScopeQuery, @Res() res: Response) {
    const data = await this.namespaceService.list({
      ...query,
      parent: null,
    });

    if (query._count) {
      const count = await this.namespaceService.count({
        ...query,
        parent: null,
      });
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Restrict namespace and user roles
   */
  @ApiOperation({ operationId: "restrictNsUserRoles" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("namespaces/:namespaceId/restrict-roles")
  async restrictRoles(
    @Param("namespaceId") namespaceId: string,
    @Body() dto: RestrictNamespaceRolesDto,
  ) {
    const ns = await this.namespaceService.get(namespaceId);
    if (!ns) {
      throw new NotFoundException({
        code: errCodes.NAMESPACE_NOT_FOUND,
        message: `Namespace ${namespaceId} not found.`,
        details: [
          {
            message: `Namespace ${namespaceId} not found.`,
            field: "namespaceId",
          },
        ],
      });
    }
    await this.namespaceService.restrictRoles(namespaceId, dto);
    await this.userService.restrictRoles(ns.ns, dto);
  }
}
