import { listUsers } from "@haivivi/auth-sdk-ts-fetch";
import { getMembershipByUser } from "@haivivi/pal-sdk-ts-fetch";
import pLimit from "p-limit";

import { settings } from "../../settings";

const limit = pLimit(settings.concurrency);

/**
 * 为C端用户生成 membership palId
 */
export async function generateMembershipPalId() {
  console.log("⏳ 开始为C端用户生成 membership palId...");

  try {
    // 1. 获取所有用户
    const usersResp = await listUsers({
      query: {
        _limit: 10000,
        scope: settings.pal.user.scopes.split(","),
      },
    });

    if (usersResp.data.length === 0) {
      console.log("⚠️  没有找到用户，无需处理");
      return;
    }

    // 2. 对每个用户调用 getMembershipByUser 生成 palId
    let successCount = 0;
    let failCount = 0;

    const tasks = usersResp.data.map((user) =>
      limit(async () => {
        try {
          // 调用 getMembershipByUser 会触发 palId 的懒加载生成
          // 如果 membership 不存在会通过 getOrCreate 创建
          const membership = await getMembershipByUser({
            body: { uid: user.id },
          });

          if (membership.data.palId) {
            successCount++;
          } else {
            failCount++;
            console.error(`  ✗ 用户 ${user.id} palId 生成失败`);
          }
        } catch (error) {
          failCount++;
          console.error(`  ✗ 处理用户 ${user.id} 时出错:`, error);
        }
      }),
    );

    await Promise.all(tasks);

    console.log("\n📈 生成统计:");
    console.log(`  总用户数: ${usersResp.data.length}`);
    console.log(`  成功: ${successCount}`);
    console.log(`  失败: ${failCount}`);
    console.log("✅ Membership palId 生成完成");
  } catch (error) {
    console.error("❌ 生成 membership palId 失败:", error);
    throw error;
  }
}
