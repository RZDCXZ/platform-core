"use server";

import { WebsiteContentStatus } from "@haivivi/pms-sdk-ts-fetch";
import { pms } from "src/lib/sdk";
import { toUserAgreementPage } from "./dto";

export const getUserAgreementContent = async (
  langCode: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    // 获取所有 UserAgreement 内容（包含 draft 和 published）
    const res = await pms.listUserAgreementContents();

    const list = (res.data ?? []).filter((item) => item.langCode === langCode);
    let data: any = null;
    //预览的情况下优先展示草稿数据，没有的话就展示已发布的数据
    if (status === "DRAFT") {
      data =
        list.find((item) => item.status === "DRAFT") ||
        list.find((item) => item.status === "PUBLISHED");
    } else {
      data = list.find((item) => item.status === "PUBLISHED");
    }

    return toUserAgreementPage(data || { langCode });
  } catch (error) {
    return toUserAgreementPage({ langCode });
  }
};
