import { pms } from "src/lib/sdk";

import { toCocomatePage } from "./dto";
import { WebsiteContentStatus } from "./type";

export const getCocomateContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    // 获取所有 Cocomate 内容（包含 draft 和 published）
    const res = await pms.listCocomateContents({
      path: { langCode: lang },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get cocomate detail data");
    }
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
    return toCocomatePage(data || { langCode: lang });
  } catch (error) {
    return toCocomatePage();
  }
};
