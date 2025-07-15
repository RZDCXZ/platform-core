import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { DeleteResult } from "mongodb";
import { Model } from "mongoose";
import { nanoid } from "nanoid";

import { JwtPayload } from "src/auth";
import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateSessionDto } from "./dto/create-session.dto";
import { ListSessionQuery } from "./dto/list-session.dto";
import { UpdateSessionDto } from "./dto/update-session.dto";
import { Session, SessionDocument } from "./entities/session.entity";

const changeDto = (
  obj: CreateSessionDto | UpdateSessionDto | ListSessionQuery,
) => {
  const { uid, ...rest } = obj;
  return {
    ...rest,
    ...(uid && { user: uid }),
  };
};
const DEFAULT_TOKEN_EXPIRES_IN = "1h";
@Injectable()
export class SessionService {
  constructor(
    @InjectModel(Session.name)
    private readonly sessionModel: Model<SessionDocument>,
    private jwtService: JwtService,
  ) {}

  create(createDto: CreateSessionDto) {
    const { key: _key, ...rest } = createDto;
    const key = _key ?? nanoid();
    const session = new this.sessionModel({
      ...changeDto(rest),
      key,
    });
    return session.save();
  }

  count(query: ListSessionQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.sessionModel.countDocuments(filter).exec();
  }

  list(query: ListSessionQuery) {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.sessionModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<SessionDocument> {
    return this.sessionModel.findById(id).exec();
  }

  listByUser(userId: string) {
    return this.sessionModel.find({ user: userId }).exec();
  }

  deleteByUser(userId: string): Promise<DeleteResult> {
    return this.sessionModel.deleteMany({ user: userId }).exec();
  }

  update(id: string, updateDto: UpdateSessionDto): Promise<SessionDocument> {
    return this.sessionModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  upsertByKey(
    key: string,
    updateDto: UpdateSessionDto,
  ): Promise<SessionDocument> {
    return this.sessionModel
      .findOneAndUpdate({ key }, changeDto(updateDto), {
        upsert: true,
        new: true,
      })
      .exec();
  }

  async delete(id: string) {
    await this.sessionModel.findByIdAndDelete(id).exec();
  }

  /**
   * 根据 key 找到 session
   *
   * @param key
   * @returns
   */
  async findByKey(key: string): Promise<SessionDocument> {
    return this.sessionModel.findOne({ key }).exec();
  }

  async refreshSession(key: string) {
    let session = await this.findByKey(key);
    if (!session) {
      throw new NotFoundException({
        code: errCodes.SESSION_NOT_FOUND,
        message: `key ${key} not found.`,
        details: [
          {
            message: `key ${key} not found.`,
            field: "key",
          },
        ],
      });
    }
    if (session.expireAt.getTime() < Date.now()) {
      throw new ForbiddenException({
        code: errCodes.SESSION_EXPIRED,
        message: "Session has expired.",
      });
    }

    if (session.shouldRotate()) {
      const duration = session.expireAt.getTime() - session.createAt?.getTime();
      session = await this.create({
        uid: session.user.id,
        expireAt: new Date(Date.now() + duration),
        tokenExpiresIn: session.tokenExpiresIn,
        acl: session.acl,
      });
    }

    const expiresIn = session.tokenExpiresIn || DEFAULT_TOKEN_EXPIRES_IN;
    const jwtpayload: JwtPayload = {
      roles: session.user.roles,
      ns: session.user.ns,
      super: session.user.super,
      acl: session.acl,
      iat: dayjs().subtract(1, "minute").unix(),
      ...(session.user.username && { uname: session.user.username }),
    };
    const token = this.jwtService.sign(jwtpayload, {
      expiresIn,
      subject: session.user.id,
    });
    return token;
  }
}
