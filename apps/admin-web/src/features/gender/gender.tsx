import { Gender } from "@haivivi/pal-sdk-ts";
import { Tag } from "antd";

/**
 * 性别
 */
export const genderUiList = [
  { value: Gender.MALE, text: "Boy", color: "blue" },
  { value: Gender.FEMALE, text: "Girl", color: "magenta" },
  { value: Gender.UNKNOWN, text: "未知", color: "" },
];
export const toGenderText = (gender: Gender) => genderUiList.find((item) => item.value === gender)?.text;

export const GenderTag: React.FC<{ gender: Gender }> = ({ gender }) => {
  const genderUi = genderUiList.find((item) => item.value === gender);
  if (!genderUi) return null;
  return <Tag color={genderUi.color}>{genderUi.text}</Tag>;
};
