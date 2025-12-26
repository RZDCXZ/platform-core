import {
  createNamespace,
  createSession,
  createUser,
  deleteSession,
  getNamespace,
  listSessions,
  listUsers,
  Namespace,
  User,
} from "@haivivi/auth-sdk-ts-fetch";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { settings } from "src/config";
import { CounterService } from "src/counter";
import { Gear, GearService } from "src/gear";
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
    private readonly gearService: GearService,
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
    const { relatedUserId, ...restQuery } = query;
    const { filter } = buildMongooseQuery(restQuery);

    if (relatedUserId) {
      filter.$or = [
        { owner: relatedUserId },
        { collaborators: relatedUserId }
      ];
    }

    return this.projectModel.countDocuments(filter).exec();
  }

  list(query: ListProjectsQuery): Promise<ProjectDocument[]> {
    const { relatedUserId, ...restQuery } = query;
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(restQuery);

    if (relatedUserId) {
      filter.$or = [
        { owner: relatedUserId },
        { collaborators: relatedUserId }
      ];
    }

    return this.projectModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<ProjectDocument | null> {
    if (isValidObjectId(searchCriteria)) {
      return this.projectModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.projectModel.findOne(query).exec();
      }else{
        return this.projectModel.findOne({ key: searchCriteria }).exec();
      }
    }
    // return Promise.resolve(null);
  }

  update(id: string, updateDto: UpdateProjectDto): Promise<ProjectDocument> {
    return this.projectModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  async upsert(uid: string, dto: CreateProjectDto) {
    const { key } = dto;
    const project = await this.get(`key:${key}`);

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

  async createScope() {
    try {
      await getNamespace({
        path: {
          namespaceIdOrNs: settings.init.scope.project,
        },
      });
    } catch (error) {
      await createNamespace({
        body: {
          name: "aiot init",
          key: settings.init.scope.project,
          parent: null,
        },
      });
    }
  }

  async resetSession(gear: Gear, project: Project) {
    // 删除所有使用 gear eid 创建的 session
    const listSessionRes = await listSessions({ query: { client: gear.id } });
    const sessions = listSessionRes.data;
    await Promise.all(
      sessions.map(async (session) => {
        await deleteSession({ path: { sessionId: session.id } });
      }),
    );

    let ns: Namespace;
    // 检查或创建对应project的namespace
    try {
      ns = (
        await getNamespace({
          path: {
            namespaceIdOrNs: `${settings.init.scope.project}/${project.id}`,
          },
        })
      )?.data;
    } catch (error) {
      // ignore
    }
    if (!ns) {
      try {
        await createNamespace({
          body: {
            name: `project-${project.id}`,
            key: project.id,
            parent: settings.init.scope.project,
          },
        });
      } catch (err: any) {
        // 如果是已存在的错误则忽略
        if (err?.response?.status !== 409) {
          throw err;
        }
        // 409 表示已存在，无需处理
      }
    }

    // 检查或创建user
    const usersRes = await listUsers({
      query: {
        username: gear.id,
        scope: [settings.init.scope.project],
      },
    });
    const users = usersRes.data;
    let user: User;
    if (users.length) {
      user = users[0];
    } else {
      user = (
        await createUser({
          body: {
            username: gear.id,
            ns: `${settings.init.scope.project}/${project.id}`,
            nickname: gear.sn,
            roles: ["biz:bubblepal-gear"],
          },
        })
      ).data;
    }
    const acl = this.gearService.buildAcl(gear.id, project.shortId);
    // 创建session
    const sessionRes = await createSession({
      body: {
        uid: user.id,
        key: gear.eid,
        client: gear.id,
        expireAt: new Date("2099-12-31"),
        acl,
        tokenExpiresIn: "1d",
      },
    });
    return sessionRes.data;
  }
}
