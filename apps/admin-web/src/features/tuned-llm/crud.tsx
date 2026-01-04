import { ListTunedLlmRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * Api Error
 */
export const tunedLLMApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    key: "key 已存在",
  },
};

/**
 * 获取预训练大模型列表
 * @param req 预训练大模型了列表请求参数
 * @returns [state, listTunedLLMs]
 */
export const useTunedLLMList = (req: ListTunedLlmRequest = {}) => {
  const [state, listTunedLLMs] = useQuery(pal.listTunedLLM, req);
  return [state, listTunedLLMs] as const;
};

/**
 * 获取预训练大模型详情
 * @param req 预训练大模型详情请求参数
 * @returns [state, TunedLLM]
 */
export const useTunedLLM = (tunedLLMId: string) => {
  const [state, TunedLLM] = useQuery(pal.getTunedLLM, { tunedLLMIdOrKey: tunedLLMId });
  return [state, TunedLLM] as const;
};
