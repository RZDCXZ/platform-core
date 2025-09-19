import { Label as BaseLabel } from "@haivivi/pal-sdk-ts-fetch";

import { Label } from "./type";

export function toLabel(label: BaseLabel): Label {
  return {
    name: label.name,
    color: label.color,
    description: label.description,
    id: label.id,
    createAt: label.createAt,
    updateAt: label.updateAt,
    createBy: label.createBy,
    updateBy: label.updateBy,
  };
}
