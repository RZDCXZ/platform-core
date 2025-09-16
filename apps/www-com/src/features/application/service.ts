import { pms } from "src/lib/sdk";
import { getApplicationDefault } from "./data";
import { toApplicationPage } from "./dto";

export const getApplicationContent = async (lang: string) => {
  try {
    const res = await pms.getApplicationContent({ path: { langCode: lang } });
    if (res.response.status !== 200) {
      throw new Error("Failed to get application data");
    }
    return toApplicationPage(res.data);
  } catch (error) {
    console.error("getApplicationContent error", error);
    return getApplicationDefault(lang);
  }
};
