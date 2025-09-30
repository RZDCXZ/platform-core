import { WebsiteContentStatus } from "@haivivi/pms-sdk-ts-fetch";
import { pms } from "src/lib/sdk";
import { toPrivacyPolicyPage } from "./dto";

export const getPrivacyPolicyContent = async (
  langCode: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    // 获取所有 PrivacyPolicy 内容（包含 draft 和 published）
    const res = await pms.listPrivacyPolicyContents({
      path: { langCode },
    });

    const list = res.data ?? [];
    let data: any = null;
    //预览的情况下优先展示草稿数据，没有的话就展示已发布的数据
    if (status === "DRAFT") {
      data =
        list.find((item: any) => item.status === "DRAFT") ||
        list.find((item: any) => item.status === "PUBLISHED");
    } else {
      data = list.find((item: any) => item.status === "PUBLISHED");
    }

    return await toPrivacyPolicyPage(data || { langCode });
  } catch (error) {
    return await toPrivacyPolicyPage({ langCode });
  }
};
