import { SelectProps } from "antd";

export enum ContentLanguage {
  EN = "en",
  ZH = "zh",
}

export const langOptions: SelectProps["options"] = [
  { value: ContentLanguage.ZH, label: "中文版" },
  { value: ContentLanguage.EN, label: "英文版" },
];
