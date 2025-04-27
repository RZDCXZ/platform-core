import { GetAboutUsContentRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * 获取 about us 内容
 * @param req about us 请求参数
 * @returns [state, get]
 */
export const useAboutUsContent = (req: GetAboutUsContentRequest) => {
  const [state, get] = useQuery(pms.getAboutUsContent, req);
  return [state, get] as const;
};

/**
 * 获取 所有 home 内容
 * @returns [state, list]
 */
export const useHomeContentList = () => {
  const [state, list] = useQuery(pms.listHomeContents);
  return [state, list] as const;
};

/**
 * 获取 所有 product 内容
 * @returns [state, list]
 */
export const useProductDetailContentList = () => {
  const [state, list] = useQuery(pms.listProductDetailContents);
  return [state, list] as const;
};

/**
 * 获取 所有 about us 内容
 * @returns [state, list]
 */
export const useAboutUsContentList = () => {
  const [state, list] = useQuery(pms.listAboutUsContents);
  return [state, list] as const;
};

/**
 * 获取 所有 application 内容
 * @returns [state, list]
 */
export const useApplicationContentList = () => {
  const [state, list] = useQuery(pms.listApplicationContents);
  return [state, list] as const;
};

/**
 * 获取 faq 内容
 * @returns [state, get]
 */
export const useFaqContent = (langCode: string) => {
  const [state, get] = useQuery(pms.getFaqContent, { langCode });
  return [state, get] as const;
};

/**
 * 获取 隐私政策
 * @returns [state, list]
 */
export const usePrivacyPolicyContentList = () => {
  const [state, list] = useQuery(pms.listPrivacyPolicyContents);
  return [state, list] as const;
};

/**
 * 获取 用户协议
 * @returns [state, list]
 */
export const useUserAgreementContentList = () => {
  const [state, list] = useQuery(pms.listUserAgreementContents);
  return [state, list] as const;
};
/**
 * 获取 所有 shop 内容
 * @returns [state, list]
 */
export const useShopList = () => {
  const [state, list] = useQuery(pms.listShops);
  return [state, list] as const;
};
export const WebsiteContentApiErrorMap: { [key: string]: { [key: string]: string } } = {};

/**
 * 获取 所有 giztoy application 内容
 * @returns [state, list]
 */
export const useGiztoyApplicationContentList = () => {
  const [state, list] = useQuery(pms.listGiztoyApplicationContents);
  return [state, list] as const;
};
