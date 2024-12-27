import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CharacterService } from 'src/character';
import { errCodes } from 'src/common';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { VoiceService } from 'src/voice';

import { CreateAccessPolicyDto } from './dto/create-access-policy.dto';
import { ListAccessPolicyQuery } from './dto/list-access-policy.dto';
import { UpdateAccessPolicyDto } from './dto/update-access-policy.dto';
import {
  AccessPolicy,
  AccessPolicyDocument,
  ResourceType,
  ResourceTypeText,
  ScopeLevel,
  ScopeLevelText,
} from './entities/access-policy.entity';

@Injectable()
export class AccessPolicyService {
  constructor(
    @InjectModel(AccessPolicy.name)
    private readonly accessPolicyModel: Model<AccessPolicyDocument>,
    private readonly voiceService: VoiceService,
    private readonly characterService: CharacterService,
  ) {}

  async generateTitle(
    resourceType: ResourceType,
    resourceId: string,
  ): Promise<string> {
    if (resourceType === ResourceType.CHARACTER) {
      const character = await this.characterService.get(resourceId);
      if (!character) {
        throw new NotFoundException({
          code: errCodes.CHARACTER_NOT_FOUND,
          message: `Character ${resourceId} not found.`,
          details: [
            {
              field: 'characterId',
              message: `Character ${resourceId} not found.`,
            },
          ],
        });
      }
      return character.name;
    } else if (resourceType === ResourceType.VOICE) {
      const voice = await this.voiceService.get(resourceId);
      if (!voice) {
        throw new NotFoundException({
          code: errCodes.VOICE_NOT_FOUND,
          message: `Voice ${resourceId} not found.`,
          details: [
            {
              field: 'voiceId',
              message: `Voice ${resourceId} not found.`,
            },
          ],
        });
      }
      return voice.name;
    }
  }

  generateDisplayName(
    scopeLevel: ScopeLevel,
    scope: string,
    resourceType: ResourceType,
    resource: string,
  ) {
    const scopeLevelText = ScopeLevelText[scopeLevel];
    const resourceTypeText = ResourceTypeText[resourceType];
    return `${scopeLevelText}${scope}的${resourceTypeText}${resource}的访问策略`;
  }

  async create(createDto: CreateAccessPolicyDto) {
    // auto display name
    if (!createDto.displayName) {
      createDto.displayName = this.generateDisplayName(
        createDto.scopeLevel,
        createDto.scope,
        createDto.resourceType,
        createDto.resource,
      );
    }

    // auto title
    if (!createDto.title) {
      createDto.title = await this.generateTitle(
        createDto.resourceType,
        createDto.resource,
      );
    }

    const createdAccessPolicy = new this.accessPolicyModel(createDto);

    return await createdAccessPolicy.save();
  }

  count(query: ListAccessPolicyQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.accessPolicyModel.countDocuments(filter).exec();
  }

  list(query: ListAccessPolicyQuery): Promise<AccessPolicyDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.accessPolicyModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<AccessPolicyDocument> {
    return this.accessPolicyModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateAccessPolicyDto,
  ): Promise<AccessPolicyDocument> {
    const accessPolicy = await this.accessPolicyModel.findById(id).exec();

    if (!accessPolicy) {
      throw new NotFoundException({
        code: errCodes.ACCESS_POLICY_NOT_FOUND,
        message: `AccessPolicy ${id} not found.`,
        details: [
          {
            field: 'accessPolicyId',
            message: `AccessPolicy ${id} not found.`,
          },
        ],
      });
    }

    // displayName 为空的时候自动生成
    if (updateDto.displayName === '') {
      const scopeLevel = updateDto.scopeLevel || accessPolicy.scopeLevel;
      const scope = updateDto.scope || accessPolicy.scope;
      const resourceType = updateDto.resourceType || accessPolicy.resourceType;
      const resource = updateDto.resource || accessPolicy.resource;

      updateDto.displayName = this.generateDisplayName(
        scopeLevel,
        scope,
        resourceType,
        resource,
      );
    }

    // titile 为空的时候自动生成
    if (updateDto.title === '') {
      const resourceType = updateDto.resourceType || accessPolicy.resourceType;
      const resource = updateDto.resource || accessPolicy.resource;

      updateDto.title = await this.generateTitle(resourceType, resource);
    }

    return this.accessPolicyModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.accessPolicyModel.findByIdAndDelete(id).exec();
  }
}
