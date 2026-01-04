"use server";

import { pms } from "src/lib/sdk";
import { getHomePageDefault } from "./data";
import { toHomePage, toLeads } from "./dto";
import { CreateLeadsDto, WebsiteContentStatus } from "./type";

export const createLeads = async (req: CreateLeadsDto) => {
  try {
    const res = await pms.createLeads({ body: req });

    if (res.response.status !== 201) {
      throw new Error("Failed to create leads");
    }

    return toLeads(res.data);
  } catch (error) {
    return null;
  }
};

export const getHomeContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    // 获取所有 home 内容（包含 draft 和 published）
    const res = await pms.listHomeContents();

    if (res.response.status !== 200) {
      throw new Error("Failed to get home page data");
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

    return toHomePage(data || { langCode: lang });
  } catch (error) {
    return getHomePageDefault(lang);
  }
};
