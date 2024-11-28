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

import { ArtAssetService } from './art-asset.service';
import { CreateArtAssetDto } from './dto/create-art-asset.dto';
import { ListArtAssetQuery } from './dto/list-art-asset.dto';
import { UpdateArtAssetDto } from './dto/update-art-asset.dto';
import { ArtAsset } from './entities/art-asset.entity';

@ApiTags('work')
@ApiBearerAuth()
@Controller('work/art-assets')
export class ArtAssetController {
  constructor(private readonly artAssetService: ArtAssetService) {}

  /**
   * Create art-asset
   */
  @ApiOperation({ operationId: 'createArtAsset' })
  @ApiCreatedResponse({
    description: 'The art-asset has been successfully created.',
    type: ArtAsset,
  })
  @Post()
  create(@Body() createDto: CreateArtAssetDto) {
    return this.artAssetService.create(createDto);
  }

  /**
   * List art-assets
   */
  @ApiOperation({ operationId: 'listArtAsset' })
  @ApiOkResponse({
    description: 'A paged array of art-asset.',
    type: [ArtAsset],
  })
  @Get()
  async list(@Query() query: ListArtAssetQuery, @Res() res: Response) {
    const count = await this.artAssetService.count(query);
    const data = await this.artAssetService.list(query);
    res.set({ 'X-Total-Count': count.toString() }).json(data);
    return data;
  }

  /**
   * Find art-asset by id
   */
  @ApiOperation({ operationId: 'getArtAsset' })
  @ApiOkResponse({
    description: 'The art-asset with expected id.',
    type: ArtAsset,
  })
  @Get(':artAssetId')
  async get(@Param('artAssetId') artAssetId: string) {
    const ArtAsset = await this.artAssetService.get(artAssetId);
    if (!ArtAsset)
      throw new NotFoundException({
        code: errCodes.ART_ASSET_NOT_FOUND,
        message: `ArtAsset ${artAssetId} not found.`,
        details: [
          {
            field: 'artAssetId',
            message: `ArtAsset ${artAssetId} not found.`,
          },
        ],
      });
    return ArtAsset;
  }

  /**
   * Update art-asset
   */
  @ApiOperation({ operationId: 'updateArtAsset' })
  @ApiOkResponse({
    description: 'The art-asset updated.',
    type: ArtAsset,
  })
  @Patch(':artAssetId')
  async update(
    @Param('artAssetId') artAssetId: string,
    @Body() updateDto: UpdateArtAssetDto,
  ) {
    const artAsset = await this.artAssetService.update(artAssetId, updateDto);
    if (!artAsset)
      throw new NotFoundException({
        code: errCodes.ART_ASSET_NOT_FOUND,
        message: `ArtAsset ${artAssetId} not found.`,
        details: [
          {
            field: 'artAssetId',
            message: `ArtAsset ${artAssetId} not found.`,
          },
        ],
      });
    return artAsset;
  }

  /**
   * Delete art-asset
   */
  @ApiOperation({ operationId: 'deleteArtAsset' })
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':artAssetId')
  async delete(@Param('artAssetId') artAssetId: string) {
    await this.artAssetService.delete(artAssetId);
  }
}
