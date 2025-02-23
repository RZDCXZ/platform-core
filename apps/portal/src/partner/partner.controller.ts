import {
  BadRequestException,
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

import { CreatePartnerDto } from './dto/create-partner.dto';
import { ListPartnerQuery } from './dto/list-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';
import { Partner } from './entities/partner.entity';
import { PartnerService } from './partner.service';

@ApiTags('partner')
@ApiBearerAuth()
@Controller('partners')
export class PartnerController {
  constructor(private readonly partnerService: PartnerService) {}

  /**
   * Create partner
   */
  @ApiOperation({ operationId: 'createPartner' })
  @ApiCreatedResponse({
    description: 'The partner has been successfully created.',
    type: Partner,
  })
  @Post()
  async create(@Body() createDto: CreatePartnerDto) {
    // 检查 scope
    if (
      createDto.loginNsKey &&
      !(await this.partnerService.checkScope(createDto.loginNsKey))
    ) {
      throw new BadRequestException({
        code: errCodes.LOGIN_NS_KEY_NOT_FOUND,
        message: `Login ns key ${createDto.loginNsKey} not found.`,
        details: [
          {
            field: 'loginNsKey',
            message: `Login ns key ${createDto.loginNsKey} not found.`,
          },
        ],
      });
    }

    // 检查角色范围
    if (
      createDto.acl?.roles &&
      !this.partnerService.checkRoles(createDto.acl.roles)
    ) {
      throw new BadRequestException({
        code: errCodes.ROLES_NOT_MATCH,
        message: `Acl roles not match.`,
        details: [
          {
            field: 'acl.roles',
            message: `Acl roles not match.`,
          },
        ],
      });
    }

    // 检查设备系列
    if (
      createDto.acl?.deviceSeries &&
      !(await this.partnerService.checkDeviceSeries(createDto.acl.deviceSeries))
    ) {
      throw new BadRequestException({
        code: errCodes.DEVICE_SERIES_NOT_MATCH,
        message: `Acl device series not match.`,
        details: [
          {
            field: 'acl.deviceSeries',
            message: `Acl device series not match.`,
          },
        ],
      });
    }

    // 检查产品
    if (
      createDto.acl?.products &&
      !(await this.partnerService.checkProducts(createDto.acl.products))
    ) {
      throw new BadRequestException({
        code: errCodes.PRODUCTS_NOT_MATCH,
        message: `Acl products not match.`,
        details: [
          {
            field: 'acl.products',
            message: `Acl products not match.`,
          },
        ],
      });
    }

    // 检查用户范围
    if (
      createDto.acl?.namespaces &&
      !(await this.partnerService.checkNamespaces(createDto.acl.namespaces))
    ) {
      throw new BadRequestException({
        code: errCodes.NAMESPACES_NOT_MATCH,
        message: `Acl namespaces not match.`,
        details: [
          {
            field: 'acl.namespaces',
            message: `Acl namespaces not match.`,
          },
        ],
      });
    }
    return this.partnerService.create(createDto);
  }

  /**
   * List partners
   */
  @ApiOperation({ operationId: 'listPartner' })
  @ApiOkResponse({
    description: 'A paged array of partner.',
    type: [Partner],
  })
  @Get()
  async list(@Query() query: ListPartnerQuery, @Res() res: Response) {
    const count = await this.partnerService.count(query);
    const data = await this.partnerService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find partner by id
   */
  @ApiOperation({ operationId: 'getPartner' })
  @ApiOkResponse({
    description: 'The partner with expected id.',
    type: Partner,
  })
  @Get(':searchCriteria')
  async get(@Param('searchCriteria') searchCriteria: string) {
    const partner = await this.partnerService.get(searchCriteria);
    if (!partner)
      throw new NotFoundException({
        code: errCodes.LABEL_NOT_FOUND,
        message: `Partner ${searchCriteria} not found.`,
        details: [
          {
            field: 'searchCriteria',
            message: `Partner ${searchCriteria} not found.`,
          },
        ],
      });
    return partner;
  }

  /**
   * Update partner
   */
  @ApiOperation({ operationId: 'updatePartner' })
  @ApiOkResponse({
    description: 'The partner updated.',
    type: Partner,
  })
  @Patch(':partnerId')
  async update(
    @Param('partnerId') partnerId: string,
    @Body() updateDto: UpdatePartnerDto,
  ) {
    // 检查 scope
    if (
      updateDto.loginNsKey &&
      !(await this.partnerService.checkScope(updateDto.loginNsKey))
    ) {
      throw new BadRequestException({
        code: errCodes.LOGIN_NS_KEY_NOT_FOUND,
        message: `Login ns key ${updateDto.loginNsKey} not found.`,
        details: [
          {
            field: 'loginNsKey',
            message: `Login ns key ${updateDto.loginNsKey} not found.`,
          },
        ],
      });
    }

    // 检查角色范围
    if (
      updateDto.acl?.roles &&
      !this.partnerService.checkRoles(updateDto.acl.roles)
    ) {
      throw new BadRequestException({
        code: errCodes.ROLES_NOT_MATCH,
        message: `Acl roles not match.`,
        details: [
          {
            field: 'acl.roles',
            message: `Acl role not match.`,
          },
        ],
      });
    }

    // 检查设备系列
    if (
      updateDto.acl?.deviceSeries &&
      !(await this.partnerService.checkDeviceSeries(updateDto.acl.deviceSeries))
    ) {
      throw new BadRequestException({
        code: errCodes.DEVICE_SERIES_NOT_MATCH,
        message: `Acl device series not match.`,
        details: [
          {
            field: 'acl.deviceSeries',
            message: `Acl device series not match.`,
          },
        ],
      });
    }

    // 检查产品
    if (
      updateDto.acl?.products &&
      !(await this.partnerService.checkProducts(updateDto.acl.products))
    ) {
      throw new BadRequestException({
        code: errCodes.PRODUCTS_NOT_MATCH,
        message: `Acl products not match.`,
        details: [
          {
            field: 'acl.products',
            message: `Acl products not match.`,
          },
        ],
      });
    }
    // 检查用户范围
    if (
      updateDto.acl?.namespaces &&
      !(await this.partnerService.checkNamespaces(updateDto.acl.namespaces))
    ) {
      throw new BadRequestException({
        code: errCodes.NAMESPACES_NOT_MATCH,
        message: `Acl namespaces not match.`,
        details: [
          {
            field: 'acl.namespaces',
            message: `Acl namespaces not match.`,
          },
        ],
      });
    }
    const partner = await this.partnerService.update(partnerId, updateDto);
    if (!partner)
      throw new NotFoundException({
        code: errCodes.LABEL_NOT_FOUND,
        message: `Partner ${partnerId} not found.`,
        details: [
          {
            field: 'partnerId',
            message: `Partner ${partnerId} not found.`,
          },
        ],
      });
    return partner;
  }

  /**
   * Delete partner
   */
  @ApiOperation({ operationId: 'deletePartner' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':partnerId')
  async delete(@Param('partnerId') partnerId: string) {
    await this.partnerService.delete(partnerId);
  }
}
