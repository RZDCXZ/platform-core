import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  MarkdownEditor,
  type MarkdownEditorProps,
} from "@/components/markdown-editor";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export interface FormMarkdownEditorProps<T extends FieldValues>
  extends Omit<MarkdownEditorProps, "value" | "onValueChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormMarkdownEditor<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...editorProps
}: FormMarkdownEditorProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <MarkdownEditor
              {...editorProps}
              value={field.value}
              onValueChange={field.onChange}
            />
          </FormControl>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
