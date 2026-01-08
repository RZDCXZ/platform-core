"use server";

import { settings } from "@/config/settings";
import { listProjectGears } from "@/features/aiot/gear";
import { listUsers } from "@/features/user/service";
import type { User } from "@/features/user/types";
import { pal } from "@/lib/sdk";

import type { ListDeviceLogsByTimelineQuery } from "./dto";
import type {
  DeviceLog,
  DeviceLogPayload,
  DeviceLogPayloadVdUpdated,
  DeviceLogPayloadVdBindingChanged,
  DeviceLogPayloadAiotInputMessage,
  DeviceLogPayloadAiotOutputCommand,
  DeviceLogPayloadAiotOutputMessage,
  DeviceLogPayloadUftChanged,
  DeviceLogPayloadVdChangeChatMode,
} from "./type";

export async function listDeviceLogsByTimeline(
  query: ListDeviceLogsByTimelineQuery,
): Promise<DeviceLog[]> {
  const {
    limit = 20,
    sort = "-createAt",
    withTranslation = true,
    withUserInfo = false,
    ...filter
  } = query;

  const res = await pal.listDeviceLogsByTimeline({
    query: {
      _limit: limit,
      _sort: sort,
      ...filter,
    },
  });

  const logs = res.data;
  let users: User[] = [];
  let userMap: Map<string, User> = new Map();
  let gearSnMap: Map<string, string> = new Map();

  // 批量查询用户信息
  if (withUserInfo || withTranslation) {
    const userIds = extractUserIdsFromLogs(logs);
    if (userIds.length > 0) {
      const userResponse = await listUsers({
        id: userIds,
        limit: userIds.length,
      });
      users = userResponse.result;
      // 创建用户映射便于查找
      userMap = new Map(users.map((user) => [user.id, user]));
    }
  }

  // 批量查询设备绑定相关的 SN 信息
  if (withTranslation) {
    const gearIds = extractGearIdsFromLogs(logs);
    if (gearIds.length > 0) {
      const { gears } = await listProjectGears(`key:${settings.aiot.project.key}`, {
        id: gearIds,
        limit: gearIds.length,
        count: false,
      });
      gearSnMap = new Map(gears.map((gear) => [gear.id, gear.sn]));
    }
  }

  // 处理翻译并添加用户信息到每个日志
  const processedLogs: DeviceLog[] = logs.map((log) => {
    const processedLog: DeviceLog = { ...log };

    if (withTranslation) {
      processedLog.contentTranslated = translateLogContent(
        log,
        userMap,
        gearSnMap,
      );
    }

    if (withUserInfo) {
      processedLog.users = log.userIds
        ?.map((id) => userMap.get(id))
        .filter(Boolean) as User[];
    }

    return processedLog;
  });

  return processedLogs;
}

/**
 * 翻译日志内容
 */
function translateLogContent(
  log: DeviceLog,
  userMap: Map<string, User>,
  gearSnMap: Map<string, string>,
): string {
  const results: string[] = [];
  let data: DeviceLogPayload = {} as DeviceLogPayload;

  try {
    if (log.payload) {
      data = JSON.parse(log.payload) as DeviceLogPayload;
    }
  } catch {
    // ignore
  }

  const logType = log.type as string;

  if (logType === "VD_UPDATED") {
    const { updateReq } = data as DeviceLogPayloadVdUpdated;

    // 切换角色
    if (
      "characterId" in updateReq &&
      (updateReq.characterId === null ||
        typeof updateReq.characterId === "string")
    ) {
      if (updateReq.characterId) {
        results.push(`切换角色至 ${updateReq.characterId}`);
      } else {
        results.push("切换为默认角色");
      }
    }

    // 设置儿童信息
    if (
      "child" in updateReq &&
      (updateReq.child === null || typeof updateReq.child === "string")
    ) {
      if (updateReq.child) {
        results.push("设置使用者信息");
      } else {
        results.push("清除使用者信息");
      }
    }

    // 设置预设提示词
    if (
      "presetPrompts" in updateReq &&
      (updateReq.presetPrompts === null ||
        Array.isArray(updateReq.presetPrompts))
    ) {
      if (updateReq.presetPrompts && updateReq.presetPrompts.length > 0) {
        results.push("设置预设提示词");
      } else {
        results.push("清除预设提示词");
      }
    }

    // 切换声音
    if (
      "voiceId" in updateReq &&
      (updateReq.voiceId === null || typeof updateReq.voiceId === "string")
    ) {
      if (updateReq.voiceId) {
        results.push(`设置自定义声音为 ${updateReq.voiceId}`);
      } else {
        results.push("清除自定义声音");
      }
    }

    // 设置提示词
    if (
      "prompt" in updateReq &&
      (updateReq.prompt === null || typeof updateReq.prompt === "string")
    ) {
      if (updateReq.prompt) {
        results.push("设置提示词");
      } else {
        results.push("清除提示词");
      }
    }

    // 设置头像
    if (
      "avatar" in updateReq &&
      (updateReq.avatar === null || typeof updateReq.avatar === "string")
    ) {
      if (updateReq.avatar) {
        results.push("设置头像");
      } else {
        results.push("清除头像");
      }
    }

    // 设置智能体名字
    if (
      "name" in updateReq &&
      (updateReq.name === null || typeof updateReq.name === "string")
    ) {
      if (updateReq.name) {
        results.push(`设置智能体名字为 ${updateReq.name}`);
      } else {
        results.push("清除智能体名字");
      }
    }

    // 设置智能体性别
    if (
      "gender" in updateReq &&
      (updateReq.gender === null || typeof updateReq.gender === "string")
    ) {
      if (updateReq.gender) {
        results.push(`设置智能体性别为 ${updateReq.gender}`);
      } else {
        results.push("清除智能体性别");
      }
    }
  } else if (logType === "VD_BINDING_CHANGED") {
    const bindingData = data as DeviceLogPayloadVdBindingChanged;
    if (bindingData.afterGearId) {
      // 绑定设备
      const sn =
        gearSnMap.get(bindingData.afterGearId) || bindingData.afterGearId;
      results.push(`绑定智能体至 ${sn}`);
    } else if (bindingData.prevGearId) {
      // 解绑设备
      const sn =
        gearSnMap.get(bindingData.prevGearId) || bindingData.prevGearId;
      results.push(`解绑智能体与 ${sn}`);
    }
  } else if (logType === "AIOT_INPUT_MESSAGE") {
    const inputData = data as DeviceLogPayloadAiotInputMessage;
    results.push(`用户说：${inputData.text}`);
  } else if (
    logType === "AIOT_OUTPUT_MESSAGE" ||
    logType === "AITO_OUTPUT_MESSAGE"
  ) {
    const outputData = data as DeviceLogPayloadAiotOutputMessage;
    results.push(`AI 回复：${outputData.text || ""}`);
  } else if (
    logType === "AIOT_OUTPUT_COMMAND" ||
    logType === "AITO_OUTPUT_COMMAND"
  ) {
    const commandData = data as DeviceLogPayloadAiotOutputCommand;
    results.push(`${commandData.text}`);
  } else if (logType === "UFT_OWNERSHIP_CHANED") {
    // UFT 所有权变更 - 使用用户信息生成详细翻译
    const uftData = data as DeviceLogPayloadUftChanged;
    const ownerUser = uftData.owner ? userMap.get(uftData.owner) : undefined;
    const recipientUser = uftData.recipient
      ? userMap.get(uftData.recipient)
      : undefined;
    const uftId = log.userFigurineTokenIds?.join(",");

    if (uftData.type === "TRANSFERRING") {
      results.push(
        `用户${ownerUser?.phone}发起转移UFT：${uftId}至用户${recipientUser?.phone}。`,
      );
    } else if (uftData.type === "TRANSFER_WITHDRAWN") {
      results.push(
        `用户${ownerUser?.phone}取消转移UFT：${uftId}至用户${recipientUser?.phone}。`,
      );
    } else if (uftData.type === "TRANSFERED") {
      results.push(
        `用户${ownerUser?.phone}完成转移UFT：${uftId}至用户${recipientUser?.phone}。`,
      );
    } else if (uftData.type === "TRANSFER_REJECT") {
      results.push(
        `用户${ownerUser?.phone}被拒绝转移UFT：${uftId}至用户${recipientUser?.phone}。`,
      );
    } else if (uftData.type === "MINT") {
      results.push(`用户${ownerUser?.phone}铸造UFT：${uftId}`);
    } else if (uftData.type === "DESTROYED") {
      results.push(`用户${ownerUser?.phone}销毁UFT：${uftId}`);
    }
  } else if (
    logType === "VD_CHANGE_CHAT_MODE" ||
    logType === "VD_CHANGE_CHAT_TYPE"
  ) {
    // 切换聊天模式翻译
    const userId = log.userIds?.[0]; // 取数组第一个用户ID
    const user = userId ? userMap.get(userId) : undefined;
    const payload = data as DeviceLogPayloadVdChangeChatMode;
    const chatMode =
      payload.changeChatModeReq?.chatMode ??
      payload.changeChatTypeReq?.chatMode;
    const modeResourceId =
      payload.changeChatModeReq?.id ?? payload.changeChatTypeReq?.id;

    results.push(
      `切换聊天模式。用户=${user?.phone || userId}，虚拟设备=${payload.virtualDeviceId}，模式=${chatMode || "--"}，ID=${modeResourceId || "--"}`,
    );
  }

  return results.join("；");
}

/**
 * 从日志中提取用户ID
 */
function extractUserIdsFromLogs(logs: DeviceLog[]): string[] {
  const userIds = new Set<string>();

  logs.forEach((log) => {
    log.userIds?.forEach((id) => userIds.add(id));
  });

  return Array.from(userIds).filter(Boolean);
}

/**
 * 从日志中提取设备ID
 */
function extractGearIdsFromLogs(logs: DeviceLog[]): string[] {
  const gearIds = new Set<string>();

  logs.forEach((log) => {
    log.gearIds?.forEach((id) => gearIds.add(id));
  });

  return Array.from(gearIds).filter(Boolean);
}
