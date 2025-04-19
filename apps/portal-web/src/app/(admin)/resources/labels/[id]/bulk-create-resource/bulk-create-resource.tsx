"use client";

import { ResourcePicker } from "./resource-picker";
import { ResourceTable } from "./resource-table";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function BulkCreateResource() {
  const { stage } = useBulkCreateResource();
  if (stage === "creating") {
    return <ResourceTable />;
  }
  return <ResourcePicker />;
}

export { BulkCreateResource };
