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
import { PartnerService } from 'src/partner';

import { CreateResourceLabelDto } from './dto/create-resource-label.dto';
import { ListResourceLabelQuery } from './dto/list-resource-label.dto';
import { UpdateResourceLabelDto } from './dto/update-resource-label.dto';
import { ResourceLabel } from './entities/resource-label.entity';
import { ResourceLabelService } from './resource-label.service';

@ApiTags('resource-label')
@ApiBearerAuth()
@Controller('resource-labels')
export class ResourceLabelController {
  constructor(
    private readonly resourceLabelService: ResourceLabelService,
    private readonly partnerService: PartnerService,
  ) {}

  /**
   * Create resource label
   */
  @ApiOperation({ operationId: 'createResourceLabel' })
  @ApiCreatedResponse({
    description: 'The resource label has been successfully created.',
    type: ResourceLabel,
  })
  @Post()
  async create(@Body() createDto: CreateResourceLabelDto) {
    const partner = await this.partnerService.get(createDto.partnerId);
    if (!partner) {
      throw new NotFoundException({
        code: errCodes.PARTNER_NOT_FOUND,
        message: `Partner ${createDto.partnerId} not found.`,
        details: [
          {
            field: 'partnerId',
            message: `Partner ${createDto.partnerId} not found.`,
          },
        ],
      });
    }
    return this.resourceLabelService.create(createDto);
  }

  /**
   * List resource labels
   */
  @ApiOperation({ operationId: 'listResourceLabel' })
  @ApiOkResponse({
    description: 'A paged array of resource labels.',
    type: [ResourceLabel],
  })
  @Get()
  async list(@Query() query: ListResourceLabelQuery, @Res() res: Response) {
    const count = await this.resourceLabelService.count(query);
    const data = await this.resourceLabelService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find resource label by id
   */
  @ApiOperation({ operationId: 'getResourceLabel' })
  @ApiOkResponse({
    description: 'The resource label with expected id.',
    type: ResourceLabel,
  })
  @Get(':searchCriteria')
  async get(@Param('searchCriteria') searchCriteria: string) {
    const resourceLabel = await this.resourceLabelService.get(searchCriteria);
    if (!resourceLabel)
      throw new NotFoundException({
        code: errCodes.RESOURCE_LABEL_NOT_FOUND,
        message: `Resource label ${searchCriteria} not found.`,
        details: [
          {
            field: 'searchCriteria',
            message: `Resource label ${searchCriteria} not found.`,
          },
        ],
      });
    return resourceLabel;
  }

  /**
   * Update resource label
   */
  @ApiOperation({ operationId: 'updateResourceLabel' })
  @ApiOkResponse({
    description: 'The resource label updated.',
    type: ResourceLabel,
  })
  @Patch(':searchCriteria')
  async update(
    @Param('searchCriteria') searchCriteria: string,
    @Body() updateDto: UpdateResourceLabelDto,
  ) {
    if (updateDto.partnerId) {
      const partner = await this.partnerService.get(updateDto.partnerId);
      if (!partner) {
        throw new NotFoundException({
          code: errCodes.PARTNER_NOT_FOUND,
          message: `Partner ${updateDto.partnerId} not found.`,
          details: [
            {
              field: 'partnerId',
              message: `Partner ${updateDto.partnerId} not found.`,
            },
          ],
        });
      }
    }
    const resourceLabel = await this.resourceLabelService.update(
      searchCriteria,
      updateDto,
    );
    if (!resourceLabel)
      throw new NotFoundException({
        code: errCodes.RESOURCE_LABEL_NOT_FOUND,
        message: `Resource label ${searchCriteria} not found.`,
        details: [
          {
            field: 'searchCriteria',
            message: `Resource label ${searchCriteria} not found.`,
          },
        ],
      });
    return resourceLabel;
  }

  /**
   * Delete resource label
   */
  @ApiOperation({ operationId: 'deleteResourceLabel' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':labelId')
  async delete(@Param('labelId') labelId: string) {
    await this.resourceLabelService.delete(labelId);
  }
}
