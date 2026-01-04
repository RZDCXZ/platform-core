import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { TTSModelSelect } from "src/features/tts-model";
import { validateMongoId } from "src/lib/validate";

export const voiceSearchItems: SearchFormItem[] = [
  {
    label: "声音资源 ID",
    name: "id",
    element: <Input placeholder="请输入声音资源 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的声音资源 ID" }],
  },
  {
    label: "声音名",
    name: "name_like",
    element: <Input placeholder="请输入声音名" allowClear />,
  },
  {
    label: "声音模型",
    name: "ttsModelId",
    element: <TTSModelSelect placeholder="请选择声音模型" allowClear />,
  },
];
