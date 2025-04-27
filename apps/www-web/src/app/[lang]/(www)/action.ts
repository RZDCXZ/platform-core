"use server";

import {
  getHomeContent,
  getShop,
  type HomePage,
  type Shop,
} from "src/features/pms";

export async function getHomePageData(lang: string): Promise<HomePage | null> {
  try {
    return await getHomeContent(lang);
  } catch (err) {
    return null;
  }
}

// 获取shop二维码URL
export async function getShopQrCodeUrl(lang: string): Promise<Shop | null> {
  try {
    return await getShop(lang);
  } catch (err) {
    return null;
  }
}
