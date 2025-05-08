import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isObjectIdOrHexString, Model } from "mongoose";

import { CounterService } from "src/counter";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateProjectDto } from "./dto/create-project.dto";
import { ListProjectsQuery } from "./dto/list-projects.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { Project, ProjectDocument } from "./entities/project.entity";

const TIMES = 3;

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(Project.name)
    private readonly projectModel: Model<ProjectDocument>,
    private readonly counterService: CounterService,
  ) {}

  async create(uid: string, createDto: CreateProjectDto) {
    let name = createDto.name;
    if (!name) {
      name = `项目${await this.counterService.incrementCounter({ name: Project.name })}`;
    }

    const shortId = await this.generateShortId(6);
    const createdProject = new this.projectModel({
      ...createDto,
      name,
      shortId,
      owner: uid,
    });
    return createdProject.save();
  }

  count(query: ListProjectsQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.projectModel.countDocuments(filter).exec();
  }

  list(query: ListProjectsQuery): Promise<ProjectDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.projectModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<ProjectDocument> {
    return this.projectModel.findById(id).exec();
  }

  getByKeyOrId(keyOrId: string): Promise<ProjectDocument> {
    if (isObjectIdOrHexString(keyOrId)) {
      return this.projectModel.findById(keyOrId).exec();
    }
    return this.projectModel.findOne({ key: keyOrId }).exec();
  }

  update(id: string, updateDto: UpdateProjectDto): Promise<ProjectDocument> {
    return this.projectModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  async upsert(uid: string, dto: CreateProjectDto) {
    const { key } = dto;
    const project = await this.getByKeyOrId(key);

    if (project) {
      return this.projectModel
        .findByIdAndUpdate(project.id, dto, { new: true })
        .exec();
    }

    let name = dto.name;
    if (!name) {
      name = `项目${await this.counterService.incrementCounter({ name: Project.name })}`;
    }

    const shortId = await this.generateShortId(6);
    return this.projectModel
      .findOneAndUpdate(
        { key },
        {
          ...dto,
          name,
          $setOnInsert: {
            shortId,
            owner: uid,
          },
        },
        {
          upsert: true,
          new: true,
        },
      )
      .exec();
  }

  delete(id: string) {
    return this.projectModel.findByIdAndDelete(id).exec();
  }

  async generateShortId(length: number) {
    const set =
      "0123456789abcdefghijklmnopqurstuvwxyzABCDEFGHIJKLMNOPQURSTUVWXYZ_-";
    const setLen = set.length;

    let shortId = "";
    for (let i = 0; i < TIMES; i++) {
      for (let j = 0; j < length; j++) {
        const p = Math.floor(Math.random() * setLen);
        shortId += set[p];
      }

      // 查看是否shortId重复
      const project = await this.projectModel.findOne({ shortId }).exec();

      if (!project) {
        return shortId;
      }

      shortId = "";
    }

    throw new InternalServerErrorException("Generate shortId failed");
  }
}
