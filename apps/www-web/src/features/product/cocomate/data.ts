import { settings } from "src/config";
import { CocomatePage } from "./type";
const domain = settings.static.endpoint;
export const cocomateDefault: CocomatePage = {
  hero: {
    videoUrl:
      `${domain}/public/assets/videos/cocomate_tvc_2510_zh.mp4`
  },
  lang: "zh",
};
