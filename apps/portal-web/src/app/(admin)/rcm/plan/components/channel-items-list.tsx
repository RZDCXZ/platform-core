"use client";

import { CircleMinus, Plus } from "lucide-react";
import {
  useFormContext,
  useFieldArray,
  type Control,
  type FieldValues,
  type Path,
  type ArrayPath,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormChannelSelect } from "@/features/plan/react/channel-select";

interface ChannelItemProps<T extends FieldValues> {
  field: { id: string };
  index: number;
  onDelete: () => void;
  showLabel?: boolean;
  showDelete?: boolean;
  control: Control<T>;
}

function ChannelItem<T extends FieldValues>({
  index,
  onDelete,
  showLabel = false,
  showDelete = true,
  control,
}: ChannelItemProps<T>) {
  const { setValue } = useFormContext<T>();

  return (
    <div className="flex gap-2 items-start">
      <div className="flex-1">
        <FormChannelSelect
          channelField={`channelItems.${index}.channel` as Path<T>}
          configField={`channelItems.${index}.config` as Path<T>}
          control={control}
          setValue={setValue}
          label={showLabel && index === 0 ? "支付渠道" : undefined}
        />
      </div>
      {showDelete && (
        <div className="flex items-center pt-[1px]">
          <button
            type="button"
            onClick={onDelete}
            className="text-foreground/60 hover:text-foreground/80 cursor-pointer transition-colors shrink-0 h-9 flex items-center justify-center"
            title="删除支付渠道"
          >
            <CircleMinus className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

interface ChannelItemsListProps<T extends FieldValues> {
  control: Control<T>;
  showLabel?: boolean;
}

export function ChannelItemsList<T extends FieldValues>({
  control,
  showLabel = true,
}: ChannelItemsListProps<T>) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "channelItems" as ArrayPath<T>,
  });

  const handleAddChannel = () => {
    append({
      channel: undefined,
      config: "",
    } as Parameters<typeof append>[0]);
  };

  const handleRemoveChannel = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <div className="space-y-2">
      {fields.map((field, index) => (
        <ChannelItem<T>
          key={field.id}
          field={field}
          index={index}
          onDelete={() => handleRemoveChannel(index)}
          showLabel={showLabel && index === 0}
          showDelete={index !== 0}
          control={control}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit gap-1.5 rounded bg-transparent"
        onClick={handleAddChannel}
      >
        <Plus className="size-4" />
        <span className="text-foreground text-xs font-medium">支付渠道</span>
      </Button>
    </div>
  );
}

