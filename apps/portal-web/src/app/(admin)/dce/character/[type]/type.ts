import { toGenderName } from "@/features/character/dto";

export enum DceCharacterPage {
  BASE_INFO = "base-info",
  TECH_INFO = "tech-info",
}

export const genderOptions = [
  { label: toGenderName("FEMALE"), value: "FEMALE" },
  { label: toGenderName("MALE"), value: "MALE" },
  { label: toGenderName("UNKNOWN"), value: "UNKNOWN" },
];
