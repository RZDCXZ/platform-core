import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createPodMember,
  CreatePodMemberDto,
  listPods,
  listVirtualDevices,
  ApprovalStatus,
} from "@haivivi/pal-sdk-ts-fetch";

import pLimit from "p-limit";
import { settings } from "../../settings";
const limit = pLimit(settings.concurrency);

export const cookPodMembers = async (count: number = 200) => {
  // 获取泡泡屋列表
  const podsResp = await listPods({ query: { _limit: 1000 } });
  const pods = podsResp.data;
  
  if (pods.length === 0) {
    console.warn("⚠️ 没有找到泡泡屋，请先创建泡泡屋");
    return;
  }

  // 获取虚拟设备列表
  const virtualDevicesResp = await listVirtualDevices({ query: { _limit: 1000 } });
  const virtualDevices = virtualDevicesResp.data;
  
  if (virtualDevices.length === 0) {
    console.warn("⚠️ 没有找到虚拟设备，请先创建虚拟设备");
    return;
  }

  const approvalStatuses: ApprovalStatus[] = ["PENDING", "APPROVED", "REJECTED"];
  
  // 跟踪已经创建的成员关系，避免重复
  const existingMemberships = new Set<string>();

  const memberDtos: CreatePodMemberDto[] = [];
  const MAX_ATTEMPTS = count * 10;
  let attempts = 0;

  while (memberDtos.length < count && attempts < MAX_ATTEMPTS) {
    attempts++;

    const pod = faker.helpers.arrayElement(pods);
    const memberDevice = faker.helpers.arrayElement(virtualDevices);
    const inviterDevice = faker.helpers.arrayElement(virtualDevices);
    
    // 确保成员设备和邀请人设备不是同一个
    if (memberDevice.id === inviterDevice.id) continue;
    
    // 生成唯一键，避免重复的成员关系
    const membershipKey = `${pod.id}-${memberDevice.id}`;
    if (existingMemberships.has(membershipKey)) continue;
    
    existingMemberships.add(membershipKey);
    
    // 大部分成员状态为已批准，少部分为待审核或拒绝
    const userStatus = faker.helpers.weightedArrayElement([
      { weight: 70, value: "APPROVED" as ApprovalStatus },
      { weight: 20, value: "PENDING" as ApprovalStatus },
      { weight: 10, value: "REJECTED" as ApprovalStatus },
    ]);
    
    // Pod状态通常和用户状态一致，但也有例外情况
    const podStatus = faker.helpers.weightedArrayElement([
      { weight: 80, value: userStatus },
      { weight: 20, value: faker.helpers.arrayElement(approvalStatuses) },
    ]);

    const dto: CreatePodMemberDto = {
      userStatus,
      podStatus,
      alias: faker.datatype.boolean({ probability: 0.4 }) 
        ? faker.person.firstName() 
        : undefined,
      podId: pod.id,
      virtualDeviceId: memberDevice.id,
      inviterId: inviterDevice.id,
    };

    memberDtos.push(dto);
  }

  if (memberDtos.length < count) {
    console.warn(
      `⚠️ 仅生成了 ${memberDtos.length} 个唯一泡泡屋成员，目标是 ${count}`
    );
  }

  await Promise.all(
    memberDtos.map((item) =>
      limit(async () => {
        try {
          await createPodMember({ body: item });
        } catch (error) {
          // 忽略重复错误，记录其他错误
          if (error instanceof Error && !error.message.includes("duplicate")) {
            console.error(`Failed to create pod member: ${error.message}`);
          }
        }
      }),
    ),
  );
};