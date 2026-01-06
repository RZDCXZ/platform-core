export type ListPresetPromptQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt" | "displayOrder" | "-displayOrder";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  createdAt_gt?: Date;
  createdAt_gte?: Date;
  createdAt_lt?: Date;
  createdAt_lte?: Date;
  displayOrder_gt?: number;
  id?: Array<(string)>;
  title_like?: string;
};

export interface PresetPrompt {
  title: string;
  prompt?: string;
  icon?: string;
  displayOrder?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface CreatePresetPromptDto {
  title: string;
}

export interface UpdatePresetPromptDto {
  title?: string;
  prompt?: string;
  icon?: string;
  displayOrder?: number;
}
