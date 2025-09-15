import { pms } from "src/lib/sdk";
import { WebsiteContentStatus } from "./types";

export const getHomeContent = async (lang: string) => {
  const res = await pms.getHomeContent({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get home page data");
  }

  return res.data;
};

export const getShop = async (lang: string) => {
  const res = await pms.getShop({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get shop data");
  }

  return res.data;
};

export const createLeads = async (req: pms.CreateLeadsData) => {
  const res = await pms.createLeads(req);

  if (res.response.status !== 201) {
    throw new Error("Failed to create leads");
  }

  return res.data;
};

export const getAboutUsContent = async (lang: string) => {
  const res = await pms.getAboutUsContent({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get about us data");
  }

  return res.data;
};

export const getApplicationContent = async (lang: string) => {
  const res = await pms.getApplicationContent({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get application data");
  }

  return res.data;
};

export const getGiztoyApplicationContent = async (lang: string) => {
  const res = await pms.getGiztoyApplicationContent({
    path: { langCode: lang },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to get giztoy application data");
  }

  return res.data;
};

export const getPrivacyPolicyContent = async (lang: string) => {
  const res = await pms.getPrivacyPolicyContent({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get privacy policy data");
  }

  return res.data;
};

export const getProductDetailContent = async (
  lang: string,
  status: WebsiteContentStatus = "PUBLISHED",
) => {
  const res = await pms.getProductDetailContent({
    path: { langCode: lang },
    query: { status },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to get product detail data");
  }

  return res.data;
};

export const getFaqContent = async (lang: string) => {
  const res = await pms.getFaqContent({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get faq data");
  }

  return res.data;
};

export const getUserAgreementContent = async (lang: string) => {
  const res = await pms.getUserAgreementContent({ path: { langCode: lang } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get user agreement data");
  }

  return res.data;
};

export const getCocomateContent = async (
  lang: string,
) => {
  const res = await pms.getCocomateContent({
    path: { langCode: lang },
  });

  if (res.response.status !== 200) {
    throw new Error("Failed to get cocomate detail data");
  }

  return res.data;
};
