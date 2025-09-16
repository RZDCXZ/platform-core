import { pms } from "src/lib/sdk";
import { toHomePage, toShop, toLeads } from "./dto";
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
    const res = await pms.getHomeContent({
      path: { langCode: lang },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get home page data");
    }

    return toHomePage(res.data);
  } catch (error) {
    return null;
  }
};

export const getShop = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  try {
    const res = await pms.getShop({
      path: { langCode: lang },
      query: { status },
    });

    if (res.response.status !== 200) {
      throw new Error("Failed to get shop data");
    }

    return toShop(res.data);
  } catch (error) {
    return null;
  }
};
