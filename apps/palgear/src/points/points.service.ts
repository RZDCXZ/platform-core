import { Gear, getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import {
  DeviceLog,
  getMembershipByUser,
  ListDeviceLogsByTimelineData,
  listDeviceLogsByTimeline,
  membershipSubtractPoint,
} from "@haivivi/pal-sdk-ts-fetch";
import { ForbiddenException, HttpStatus, Injectable, NotFoundException } from "@nestjs/common";
import { DeviceLogType as PalgearDeviceLogType } from "@repo/shared-module/device-log/entities/enums";

import { errCodes } from "src/common";
import { settings } from "src/config";

import { ConsumePointDto, ListPointsQueryDto } from "./dto";
import { PointRecord, PointsConsumeResult, PointsResult } from "./entities/points.entity";

@Injectable()
export class PointsService {
  /**
   * 获取积分记录
   *
   * @param gearId - 设备ID
   * @returns 总积分和积分明细列表
   */
  async getPoints(
    gearId: string,
    query: ListPointsQueryDto,
  ): Promise<PointsResult> {
    // 1. 通过 gearId 获取 gear，并使用 gear.bindTo 作为 uid
    const gear = await this.getGearByGearId(gearId);
    const uid = this.validateGearBinding(gear, gearId);

    // 2. 通过 uid 获取 membership 和 pointBalance
    const membershipRes = await getMembershipByUser({
      body: { uid },
    });
    const membership = membershipRes.data;
    const total = membership.pointBalance || 0;

    // 3. 查询积分相关的 DeviceLog
    const limit = query?._limit ?? 10;
    const sort = query?._sort ?? "-createAt";
    const createAt_lt = query?.createAt_lt;
    const createAt_gt = query?.createAt_gt;

    const deviceLogsRes = await listDeviceLogsByTimeline({
      query: {
        type: [
          PalgearDeviceLogType.USER_POINT_ADDED,
          PalgearDeviceLogType.USER_POINT_SUBTRACTED,
        ],
        userIds: [uid],
        _limit: limit,
        _sort: sort,
        ...(createAt_lt && { createAt_lt }),
        ...(createAt_gt && { createAt_gt }),
      } as ListDeviceLogsByTimelineData,
    });

    // 4. 转换为 list 格式
    const list: PointRecord[] = (deviceLogsRes.data || []).map(
      (log: DeviceLog) => {
        let payload: any = {};
        if (log.payload) {
          try {
            payload = JSON.parse(log.payload);
          } catch (e) {
            // 如果解析失败，使用空对象
          }
        }

      // 获取 title
      let title = payload?.description ?? "";
      if (!title) {
        switch (payload.type) {
          case "USER_CHECK_IN":
            title = "用户打卡";
            break;
          case "GEAR_CHECK_IN":
            title = "设备打卡";
            break;
          case "ADJUST":
            title = "管理员调整";
            break;
          case "GEAR_GAME_CONSUME":
            title = "游戏消费";
            break;
          default:
            title = "其他";
            break;
        }
      }

        // 获取 amount：SUBTRACTED 的要取负值
        let amount = Number(payload?.amount ?? 0);
        if (Number.isNaN(amount)) amount = 0;
        if (log.type === PalgearDeviceLogType.USER_POINT_SUBTRACTED) {
          amount = -Math.abs(amount);
        }

        return { title, amount };
      },
    );
    return { total, list };
  }

  /**
   * 消耗积分
   *
   * @param gearId - 设备ID
   * @param dto - 消耗积分参数
   * @returns 更新后的 membership
   */
  async consumePoints(gearId: string, dto: ConsumePointDto): Promise<PointsConsumeResult> {
    // 1. 通过 gearId 获取 gear，并使用 gear.bindTo 作为 uid
    const gear = await this.getGearByGearId(gearId);
    const uid = this.validateGearBinding(gear, gearId);

    // 2. 通过 uid 获取 membership
    const membershipRes = await getMembershipByUser({
      body: { uid },
    });
    const membership = membershipRes.data;

    // 3. 调用 subtractPoint 扣减积分
    try {
      const result = await membershipSubtractPoint({
        path: { membershipId: membership.id },
        body: {
          type: dto.type,
          amount: dto.amount,
          description: dto.description || "游戏消费",
        },
      });

      return { total: result.data.pointBalance || 0 };
    } catch (error: any) {
      if (error?.status === HttpStatus.TOO_MANY_REQUESTS) {
        return {
          total: membership.pointBalance || 0,
          insufficient: true,
        };
      }
      throw error;
    }

  }

  /**
   * 通过 gearId 获取 gear
   */
  private async getGearByGearId(gearId: string): Promise<Gear> {
    try {
      const gearRes = await getProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: gearId,
        },
      });
      return gearRes.data as Gear;
    } catch (error: any) {
      if (error?.status === 404) {
        throw new NotFoundException({
          code: errCodes.GEAR_NOT_FOUND,
          message: `Gear not found for gearId ${gearId}`,
          details: [
            {
              field: "gearId",
              message: `Gear not found for gearId ${gearId}`,
            },
          ],
        });
      }
      throw error;
    }
  }

  /**
   * 验证 gear 是否绑定用户，返回 uid
   */
  private validateGearBinding(gear: Gear, gearId: string): string {
    const uid = gear.bindTo;
    if (!uid) {
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_BIND,
        message: `Gear ${gearId} is not bound to any user.`,
        details: [
          {
            field: "gearId",
            message: `Gear ${gearId} is not bound to any user.`,
          },
        ],
      });
    }
    return uid;
  }
}
