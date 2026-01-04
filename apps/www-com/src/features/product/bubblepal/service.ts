"use server";

import { pms } from "src/lib/sdk";

import { toBubblepalPage } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getBubblepalContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    // 获取所有 bubblepal 内容（包含 draft 和 published）
    const res = await pms.listProductDetailContents();

    if (res.response.status !== 200) {
      throw new Error("Failed to get bubblepal detail data");
    }

    if (res.response.status !== 200) {
      throw new Error("Failed to get bubblepal detail data");
    }
    const list = (res.data ?? []).filter((item) => item.langCode === lang);
    let data: any = null;
    //预览的情况下优先展示草稿数据，没有的话就展示已发布的数据
    if (status === "DRAFT") {
      data =
        list.find((item) => item.status === "DRAFT") ||
        list.find((item) => item.status === "PUBLISHED");
    } else {
      data = list.find((item) => item.status === "PUBLISHED");
    }
    return toBubblepalPage(data || { langCode: lang });
  } catch (error) {
    return toBubblepalPage({ langCode: lang });
  }
};
