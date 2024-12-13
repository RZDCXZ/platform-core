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

import { AssetService } from './asset.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { ListAssetQuery } from './dto/list-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { Asset } from './entities/asset.entity';

@ApiTags('work')
@ApiBearerAuth()
@Controller('work/resources/assets')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  /**
   * Create asset
   */
  @ApiOperation({ operationId: 'createAsset' })
  @ApiCreatedResponse({
    description: 'The asset has been successfully created.',
    type: Asset,
  })
  @Post()
  create(@Body() createDto: CreateAssetDto) {
    return this.assetService.create(createDto);
  }

  /**
   * List assets
   */
  @ApiOperation({ operationId: 'listAsset' })
  @ApiOkResponse({
    description: 'A paged array of asset.',
    type: [Asset],
  })
  @Get()
  async list(@Query() query: ListAssetQuery, @Res() res: Response) {
    const count = await this.assetService.count(query);
    const data = await this.assetService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find asset by id
   */
  @ApiOperation({ operationId: 'getAsset' })
  @ApiOkResponse({
    description: 'The asset with expected id.',
    type: Asset,
  })
  @Get(':assetId')
  async get(@Param('assetId') assetId: string) {
    const Asset = await this.assetService.get(assetId);
    if (!Asset)
      throw new NotFoundException({
        code: errCodes.ASSET_NOT_FOUND,
        message: `Asset ${assetId} not found.`,
        details: [
          {
            field: 'assetId',
            message: `Asset ${assetId} not found.`,
          },
        ],
      });
    return Asset;
  }

  /**
   * Update asset
   */
  @ApiOperation({ operationId: 'updateAsset' })
  @ApiOkResponse({
    description: 'The asset updated.',
    type: Asset,
  })
  @Patch(':assetId')
  async update(
    @Param('assetId') assetId: string,
    @Body() updateDto: UpdateAssetDto,
  ) {
    const asset = await this.assetService.update(assetId, updateDto);
    if (!asset)
      throw new NotFoundException({
        code: errCodes.ASSET_NOT_FOUND,
        message: `Asset ${assetId} not found.`,
        details: [
          {
            field: 'assetId',
            message: `Asset ${assetId} not found.`,
          },
        ],
      });
    return asset;
  }

  /**
   * Delete asset
   */
  @ApiOperation({ operationId: 'deleteAsset' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':assetId')
  async delete(@Param('assetId') assetId: string) {
    await this.assetService.delete(assetId);
  }
}
