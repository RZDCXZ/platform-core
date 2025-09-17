import { Shop } from "./type";

export const shopDefault: Shop = {
  lang: "zh",
  tmallQr: "/assets/qr-image/tmall-qr.svg",
  tikTokQr: "/assets/qr-image/tiktok-qr.png",
  officialQr: "/assets/qr-image/haivivi-qr.svg",
  tmallUrl: "https://haivivi.tmall.com",
  tikTokCommand:
    "3-:/l 12/09 m@d.aA 【{0}】\n有很多很赞的宝贝，快来看看吧！\n︽︽WTae28F9FO8︽︽长按鍑淛此条消息，da👐ÞÒúýĭń搜索",
  officialUrl:
    "https://shop142032483.youzan.com/v2/showcase/homepage?kdt_id=141840315&scan=3&from=kdt&shopAutoEnter=1",
};

// 移动端标签图片列表
export const labelImgList: string[] = [
  "/assets/shop-labels/tmall.png",
  "/assets/shop-labels/tiktok.png",
  "/assets/shop-labels/haivivi.png",
];
