import { ListTtsModelsRequest } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取声音模型列表
 * @param req 声音模型列表请求参数
 * @returns [state, listTTSModels]
 */
export const useTTSModelList = (req: ListTtsModelsRequest = {}) => {
  const [state, listTTSModels] = useQuery(pal.listTtsModels, req);
  return [state, listTTSModels] as const;
};

/**
 * 获取声音模型详情
 * @param req 声音模型详情请求参数
 * @returns [state, ttsModel]
 */
export const useTTSModel = (ttsModelId: string) => {
  const [state, ttsModel] = useQuery(pal.getTtsModel, { ttsModelId });
  return [state, ttsModel] as const;
};
