import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { customAlphabet } from "nanoid";

import { errCodes } from "src/common";
import { settings } from "src/config";
import {
  DeviceLogDocument,
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";
import {
  DeviceLogPayloadUserPointUpdated,
  UserPointUpdateType,
} from "src/device-log/entities/payload-user-point-updated.entity";
import { MembershipRenewedEvent } from "src/events";
import { MEMBERSHIP_RENEWED } from "src/events/constants";
import { GearCheckInType } from "src/gear-check-in-record/entities/gear-check-in-record.entity";
import { GearCheckInRecordService } from "src/gear-check-in-record/gear-check-in-record.service";
import { dayjs } from "src/lib/dayjs";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { OrderService, OrderStatus } from "src/order";
import { PaymentDocument, PaymentService } from "src/payment";
import { Plan, PlanPeriod } from "src/plan";
import { SubscriptionService, SubscriptionStatus } from "src/subscription";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { CreateMembershipDto } from "./dto/create-membership.dto";
import { FixGearEventsPointsDto } from "./dto/fix-gear-events-points.dto";
import { ListMembershipQuery } from "./dto/list-membership.dto";
import { UpdateMembershipDto } from "./dto/update-membership.dto";
import { UpdatePointDto } from "./dto/update-point.dto";
import { Membership, MembershipDocument } from "./entities/membership.entity";

@Injectable()
export class MembershipService {
  constructor(
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
    private readonly orderService: OrderService,
    private readonly paymentService: PaymentService,
    private readonly subscriptionService: SubscriptionService,
    private readonly userService: UserService,
    private readonly deviceLogService: DeviceLogService,
    @Inject(forwardRef(() => GearCheckInRecordService))
    private readonly gearCheckInRecordService: GearCheckInRecordService,
  ) {}

  async generatePalId(
    membershipId: string,
  ): Promise<MembershipDocument | void> {
    const alphabet = "2346789abcdefghijkmnpqrtwxyzABCDEFGHJKLMNPQRTUVWXYZ";
    let len = 6;
    // 尝试生成 6 位 palId，最长不超过 8 位
    while (len <= 8) {
      try {
        const palId = customAlphabet(alphabet, len)();
        const membership = await this.membershipModel
          .findByIdAndUpdate(
            membershipId,
            {
              palId,
            },
            { new: true },
          )
          .exec();
        return membership;
      } catch (error: any) {
        if (error?.code === 11000) {
          // 如果是 duplicate key error，则继续尝试生成+1位的 palId
          len++;
        } else {
          console.error("generatePalId err", error);
          return;
        }
      }
    }
  }

  async create(createDto: CreateMembershipDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        "Error retrieving user scope during membership creation:",
        error,
      );
    }
    const createdMembership = new this.membershipModel({
      ...createDto,
      userScope: user?.scope,
    });
    const membership = await createdMembership.save();
    const updatedMembership = await this.generatePalId(membership.id);
    return updatedMembership || membership;
  }

  count(query: ListMembershipQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.membershipModel.countDocuments(filter).exec();
  }

  list(query: ListMembershipQuery): Promise<MembershipDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.membershipModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async get(id: string): Promise<MembershipDocument> {
    const membership = await this.membershipModel.findById(id).exec();
    if (membership && !membership.palId) {
      const updatedMembership = await this.generatePalId(id);
      return updatedMembership || membership;
    }
    return membership;
  }

  async getByUId(uid: string): Promise<MembershipDocument> {
    const membership = await this.membershipModel.findOne({ uid }).exec();
    if (membership && !membership.palId) {
      const updatedMembership = await this.generatePalId(membership.id);
      return updatedMembership || membership;
    }
    return membership;
  }

  async getByPalId(palId: string): Promise<MembershipDocument> {
    return await this.membershipModel.findOne({ palId }).exec();
  }

  async update(
    id: string,
    updateDto: UpdateMembershipDto,
  ): Promise<MembershipDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto["userScope"] = user.scope;
      }
    } catch (error) {
      console.error(
        "Error retrieving user scope during membership update:",
        error,
      );
    }
    return this.membershipModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.membershipModel.findByIdAndDelete(id).exec();
  }

  deleteByUId(uid: string) {
    return this.membershipModel.findOneAndDelete({ uid }).exec();
  }

  async upsertByUId(uid: string, createDto: CreateMembershipDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        "Error retrieving user scope during membership upsert:",
        error,
      );
    }
    return this.membershipModel
      .findOneAndUpdate(
        { uid },
        {
          ...createDto,
          userScope: user?.scope,
        },
        {
          upsert: true,
          new: true,
        },
      )
      .exec();
  }

  async getOrCreate(
    query: Partial<Membership>,
    update: Partial<Membership>,
  ): Promise<MembershipDocument> {
    try {
      const user = await this.userService.get(query.uid);
      update["userScope"] = user.scope;
    } catch (error) {
      console.error(
        "Error retrieving user scope during membership get or create:",
        error,
      );
    }
    const membership = await this.membershipModel
      .findOneAndUpdate(
        query,
        { $setOnInsert: update },
        {
          new: true, // Return the updated or inserted document
          upsert: true, // Insert a new document if no document matches the query
        },
      )
      .exec();

    if (!membership.palId) {
      const updatedMembership = await this.generatePalId(membership.id);
      return updatedMembership || membership;
    }
    return membership;
  }

  /**
   * 获取会员有效期天数
   * @param period
   * @returns
   */
  getPeriodDays(period: PlanPeriod) {
    switch (period) {
      case PlanPeriod.MONTH:
        return 31;
      case PlanPeriod.QUARTER:
        return 3 * 31;
      case PlanPeriod.YEAR:
        return 12 * 31;
      default:
        return 0;
    }
  }

  /**
   * 延长会员有效期
   */
  @OnEvent(MEMBERSHIP_RENEWED)
  async renew(payload: MembershipRenewedEvent): Promise<PaymentDocument> {
    const { payment, gtmLabels } = payload;

    const { order, subscription, uid } = payment;

    let plan: Plan;
    let periodDays = 0;

    // 订单来的
    if (order) {
      if (!order.plan) {
        console.error(
          `Failed to renew membership: No plan found in order, orderId=${order.id}`,
        );
        return;
      }
      plan = order.plan;
      periodDays = this.getPeriodDays(plan.period);

      // 更新 order
      const ok = await this.orderService.compareStatusAndUpdate(
        payment.order.id,
        OrderStatus.UNPAID,
        {
          status: OrderStatus.COMPLETED,
          purchaseAt: payment.purchaseAt,
          channel: payment.channel,
        },
      );
      if (!ok) {
        throw new Error(
          `Failed to renew membership: Order status is not UNPAID, orderId=${order.id}`,
        );
      }
    }
    // 订阅来的
    else if (subscription) {
      if (!subscription.plan) {
        console.error(
          `Failed to renew membership: No plan found in subscription, subscriptionId=${subscription.id}`,
        );
        return;
      }
      plan = subscription.plan;
      periodDays = this.getPeriodDays(plan.period);

      // 下次订阅时间
      const nextRenewAt = dayjs()
        .add(periodDays * 24 - settings.subscription.triggerBufferTime, "h")
        .toDate();

      let status = SubscriptionStatus.VALID;
      const { externalId } = payment;
      const renewCount = externalId.split("/")[1];
      const nextRenewCount = +(renewCount || 0);

      if (
        nextRenewCount >= subscription.maximumRenewCount &&
        subscription.maximumRenewCount > 0
      ) {
        status = SubscriptionStatus.CANCELLED;
      }

      // 更新订阅
      const ok =
        await this.subscriptionService.compareRenewCountStatusAndUpdate(
          subscription.id,
          subscription.renewCount,
          status,
          {
            renewCount: nextRenewCount,
            paidTotal: (+subscription.paidTotal + +payment.amount).toString(),
            nextRenewAt,
            status,
            channel: payment.channel,
          },
        );
      if (!ok) {
        return;
      }
    } else {
      console.error(
        `Failed to renew membership: Unknown payment source, paymentId=${payment.id}`,
      );
      return;
    }

    if (periodDays == 0) {
      return;
    }

    const nowSec = Math.ceil(Date.now() / 1000);
    const addSec = periodDays * 24 * 60 * 60;

    // 给会员延长期限(或创建新会员)
    // 1. 尝试新建会员
    const user = await this.userService.get(uid);
    let membership = await this.membershipModel
      .findOneAndUpdate(
        { uid },
        {
          $setOnInsert: {
            uid,
            gtmLabels: gtmLabels || [],
            expiryUnixSec: nowSec + addSec,
            userScope: user?.scope,
          },
        },
        {
          upsert: true,
          new: false,
        },
      )
      .exec();

    if (!membership) {
      // 更新 payment
      return await this.paymentService.update(payment.id, {
        data: JSON.stringify({
          extendSec: addSec,
          expireAtAfterPurchase: new Date((nowSec + addSec) * 1000),
        }),
      });
    }

    // 2. 尝试更新已过期会员
    membership = await this.membershipModel
      .findOneAndUpdate(
        {
          uid,
          expiryUnixSec: { $lte: nowSec },
        },
        {
          $set: { expiryUnixSec: nowSec + addSec },
          $addToSet: { gtmLabels: { $each: gtmLabels || [] } },
        },
        { new: true },
      )
      .exec();
    if (!membership) {
      // 3. 尝试延长会员有效期
      membership = await this.membershipModel
        .findOneAndUpdate(
          {
            uid,
            expiryUnixSec: { $gt: nowSec },
          },
          {
            $inc: { expiryUnixSec: addSec },
            $addToSet: { gtmLabels: { $each: gtmLabels || [] } },
          },
          { new: true },
        )
        .exec();
    }

    if (!membership) {
      // 理论上不会存在此情况，出现此情况只能是在尝试更新过期会员后，会员的有效期被设置
      // 为过去的值（如可能以后出现的：会员被禁用等其他情况）
      throw new Error(
        `Failed to renew membership: Membership not found, uid=${uid}`,
      );
    }

    // 更新 payment
    return await this.paymentService.update(payment.id, {
      data: JSON.stringify({
        extendSec: addSec,
        expireAtAfterPurchase: membership.expireAt,
      }),
    });
  }

  async addPoint(membershipId: string, dto: Pick<UpdatePointDto, "amount">) {
    const { amount } = dto;
    return this.membershipModel
      .findByIdAndUpdate(
        membershipId,
        {
          $inc: { pointBalance: amount },
        },
        { new: true },
      )
      .exec();
  }

  async subtractPoint(
    membershipId: string,
    dto: Pick<UpdatePointDto, "amount">,
  ) {
    const { amount } = dto;

    // 先获取会员信息
    const membership = await this.membershipModel.findById(membershipId).exec();
    if (!membership) {
      throw new NotFoundException({
        code: errCodes.MEMBERSHIP_NOT_FOUND,
        message: `Membership ${membershipId} not found.`,
        details: [
          {
            field: "membershipId",
            message: `Membership ${membershipId} not found.`,
          },
        ],
      });
    }

    // 检查积分余额是否足够
    if (membership.pointBalance < amount) {
      throw new HttpException({
        code: errCodes.INSUFFICIENT_POINTS,
        message: `Insufficient points. Current balance: ${membership.pointBalance}, required: ${amount}`,
        details: [
          {
            field: "amount",
            message: `Insufficient points. Current balance: ${membership.pointBalance}, required: ${amount}`,
          },
        ],
      }, HttpStatus.TOO_MANY_REQUESTS);
    }

    return this.membershipModel
      .findByIdAndUpdate(
        membershipId,
        {
          $inc: { pointBalance: -amount },
        },
        { new: true },
      )
      .exec();
  }

  async fixGearEventsPoints(
    membershipId: string,
    dto: FixGearEventsPointsDto,
    uid: string,
  ) {
    const { start, end } = dto;
    // 首先获取会员
    const membership = await this.get(membershipId);
    if (!membership) {
      throw new NotFoundException({
        code: errCodes.MEMBERSHIP_NOT_FOUND,
        message: `Membership ${membershipId} not found.`,
        details: [
          {
            field: "membershipId",
            message: `Membership ${membershipId} not found.`,
          },
        ],
      });
    }

    try {
      // 使用 UTC 时间计算日期范围
      // start 和 end 是 UTC 时间字符串，需要转换为 Date
      const days: Date[] = [];
      let current = dayjs.utc(start);
      const last = dayjs.utc(end);

      while (current.isBefore(last) || current.isSame(last, "day")) {
        days.push(current.toDate());
        current = current.add(1, "day");
      }

      if (days.length === 0) {
        return membership;
      }

      // 并行查询优化：使用控制并发的查询方法
      // 每个子方法内部已经实现了并发控制，避免数据库压力
      const [aiotLogsMap, pointLogsMap] = await Promise.all([
        this.getAiotLogsGroupedByDay(membership.uid, days),
        this.getPointLogsGroupedByDay(membership.uid, days),
      ]);

      // 创建设备打卡记录和积分日志（自动添加积分）
      await this.createMissingCheckInRecords(
        days,
        aiotLogsMap,
        pointLogsMap,
        uid,
      );

      // 重新获取会员信息（积分已在创建打卡记录时更新）
      return await this.get(membership.id);
    } catch (error) {
      // 记录错误但不抛出异常，避免中断流程
      // 重要：出错时不添加积分，避免因错误导致用户获得不应该得到的积分
      console.error(
        `Error fixing gear events points for membership ${membershipId}:`,
        error,
      );
      // 仍然返回会员资格以维持API契约
      return membership;
    }
  }

  /**
   * 获取按天分组的AIOT日志用于优化（针对大量日志优化）
   * 使用存在性查询而非加载具体数据
   */
  private async getAiotLogsGroupedByDay(
    uid: string,
    days: Date[],
  ): Promise<Map<string, DeviceLogDocument | undefined>> {
    const logsMap = new Map<string, DeviceLogDocument | undefined>();

    // 使用并发查询提高效率，但控制并发数量避免数据库压力
    const concurrency = 5; // 最多5个并发查询
    const chunks: Date[][] = [];
    for (let i = 0; i < days.length; i += concurrency) {
      chunks.push(days.slice(i, i + concurrency));
    }

    for (const chunk of chunks) {
      const promises = chunk.map(async (day) => {
        // day 已经是 UTC 时间，格式化为 YYYY-MM-DD 用于 key
        const dayKey = dayjs.utc(day).format("YYYY-MM-DD");
        // 使用 UTC 时间，day 已经是 UTC 的 00:00:00，直接使用
        const dayStart = dayjs.utc(day).startOf("day").toDate();
        const dayEnd = dayjs.utc(day).endOf("day").toDate();

        try {
          // 只查询是否存在，使用 limit: 1 来提高查询效率
          const aiotLogs = await this.deviceLogService.listByTimeline({
            userIds: [uid],
            type: [
              DeviceLogType.AIOT_INPUT_MESSAGE,
              DeviceLogType.AITO_OUTPUT_MESSAGE,
              DeviceLogType.AITO_INPUT_COMMAND,
              DeviceLogType.AITO_OUTPUT_COMMAND,
            ],
            createAt_gte: dayStart,
            createAt_lte: dayEnd,
            _limit: 1, // 只需要知道是否存在，不需要获取所有记录
          });

          return {
            dayKey,
            log: aiotLogs.length > 0 ? aiotLogs[0] : undefined,
          };
        } catch (error) {
          console.warn(`Failed to query AIOT logs for day ${dayKey}:`, error);
          return { dayKey, log: undefined };
        }
      });

      const results = await Promise.all(promises);
      results.forEach(({ dayKey, log }) => {
        logsMap.set(dayKey, log);
      });
    }

    return logsMap;
  }

  /**
   * 获取按天分组的积分日志用于优化（针对大量日志优化）
   * 使用并发查询提高效率
   */
  private async getPointLogsGroupedByDay(
    uid: string,
    days: Date[],
  ): Promise<Map<string, boolean>> {
    const gearCheckInMap = new Map<string, boolean>();

    // 使用并发查询，积分日志通常较少，可以稍微提高并发数
    const concurrency = 8;
    const chunks: Date[][] = [];
    for (let i = 0; i < days.length; i += concurrency) {
      chunks.push(days.slice(i, i + concurrency));
    }

    for (const chunk of chunks) {
      const promises = chunk.map(async (day) => {
        // day 已经是 UTC 时间，格式化为 YYYY-MM-DD 用于 key
        const dayKey = dayjs.utc(day).format("YYYY-MM-DD");
        // 使用 UTC 时间，day 已经是 UTC 的 00:00:00，直接使用
        const dayStart = dayjs.utc(day).startOf("day").toDate();
        const dayEnd = dayjs.utc(day).endOf("day").toDate();

        try {
          const pointLogs = await this.deviceLogService.listByTimeline({
            userIds: [uid],
            type: [DeviceLogType.USER_POINT_ADDED],
            createAt_gte: dayStart,
            createAt_lte: dayEnd,
            _limit: 10, // 理论上每天最多几个积分记录
          });

          // 检查当天是否有设备打卡积分日志
          const hasGearCheckIn = pointLogs.some((log) => {
            try {
              const payload: DeviceLogPayloadUserPointUpdated = JSON.parse(
                log.payload,
              );
              return payload?.type === UserPointUpdateType.GEAR_CHECK_IN;
            } catch {
              return false; // JSON 解析失败，当作没有设备打卡积分
            }
          });

          return { dayKey, hasGearCheckIn };
        } catch (error) {
          console.warn(`Failed to query point logs for day ${dayKey}:`, error);
          return { dayKey, hasGearCheckIn: true }; // 查询失败时保守处理，认为已有积分，避免误加积分
        }
      });

      const results = await Promise.all(promises);
      results.forEach(({ dayKey, hasGearCheckIn }) => {
        gearCheckInMap.set(dayKey, hasGearCheckIn);
      });
    }

    return gearCheckInMap;
  }

  /**
   * 创建缺失的设备打卡记录和积分日志
   */
  private async createMissingCheckInRecords(
    days: Date[],
    aiotLogsMap: Map<string, DeviceLogDocument | undefined>,
    pointLogsMap: Map<string, boolean>,
    uid: string,
  ): Promise<void> {
    const promises = days.map(async (day) => {
      // day 已经是 UTC 时间，格式化为 YYYY-MM-DD 用于 key
      const dayKey = dayjs.utc(day).format("YYYY-MM-DD");
      const aiotLog = aiotLogsMap.get(dayKey);
      const hasGearCheckInPoints = pointLogsMap.get(dayKey) || false;

      // 如果当天有AIOT日志但没有设备打卡积分，则创建打卡记录
      if (!aiotLog || hasGearCheckInPoints) {
        return;
      }

      const gearId = aiotLog.gearIds[0] ?? "";
      if (!gearId) {
        console.warn(`No gearId found in AIOT log for day ${dayKey}`);
        return;
      }

      try {
        // 使用 UTC 时间，day 已经是 UTC 的 00:00:00，直接使用
        const checkInAt = dayjs.utc(day).startOf("day").toDate();

        // 使用 service 创建设备打卡记录（自动添加积分）
        const { created, virtualDevice } =
          await this.gearCheckInRecordService.create({
            gearId,
            type: GearCheckInType.DAILY_FIRST_CHAT,
            checkInAt,
            userAgent: "SYSTEM",
            checkInIp: "SYSTEM",
          });

        // 手动创建设备日志
        await this.deviceLogService.create({
          type: DeviceLogType.USER_POINT_ADDED,
          userId: uid,
          source: DeviceLogSource.SYSTEM,
          userIds: [virtualDevice.uid, created.userId],
          virtualDeviceIds: [virtualDevice.id],
          gearIds: [virtualDevice.gearId],
          characterIds: [virtualDevice.characterId],
          chatTopicIds: [virtualDevice.chatTopicId],
          payload: JSON.stringify({
            userId: created.userId,
            type: UserPointUpdateType.GEAR_CHECK_IN,
            gearId: created.gearId,
            virtualDeviceId: created.virtualDeviceId,
            gearCheckInRecordId: created.id,
            amount: settings.checkInPoint,
          }),
        });
      } catch (error: any) {
        // 忽略重复键错误（记录可能已存在）
        if (error.code === 11000 || error.message?.includes("E11000")) {
          console.warn(
            `Gear check-in record already exists for gearId: ${gearId} on ${dayKey}`,
          );
          return;
        }
        console.error(
          `Error creating check-in record for gearId: ${gearId} on ${dayKey}:`,
          error,
        );
      }
    });

    await Promise.all(promises);
  }
}
