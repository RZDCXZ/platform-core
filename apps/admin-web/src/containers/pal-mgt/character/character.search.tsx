import { Input, InputNumber } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { CharacterTagSelect, CharacterTypeSelect } from "src/features/character";
import { TunedLLMSelect } from "src/features/tuned-llm";
import { VoiceSelect } from "src/features/voice";
import { validateMongoId } from "src/lib/validate";

export const characterSearchItems: SearchFormItem[] = [
  {
    label: "角色 ID",
    name: "id",
    element: <Input placeholder="请输入角色 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的角色 ID" }],
  },
  {
    label: "角色名",
    name: "name_like",
    element: <Input placeholder="请输入角色名" allowClear />,
  },
  {
    label: "类型",
    name: "type",
    element: <CharacterTypeSelect placeholder="请选择类型" allowClear />,
  },
  {
    label: "系列",
    name: "series",
    element: <InputNumber style={{ width: "100%" }} placeholder="请输入系列" />,
  },
  {
    label: "标签",
    name: "tagIds",
    element: <CharacterTagSelect placeholder="请选择标签" allowClear />,
  },
  {
    label: "搜索关键字",
    name: "keywords",
    element: <Input placeholder="请输入搜索关键字" allowClear />,
  },
  {
    label: "预训练大模型",
    name: "tunedLLMId",
    element: <TunedLLMSelect placeholder="请选择预训练大模型" allowClear />,
  },
  {
    label: "声音资源",
    name: "voiceId",
    element: <VoiceSelect placeholder="请选择声音资源" allowClear />,
  },
];
