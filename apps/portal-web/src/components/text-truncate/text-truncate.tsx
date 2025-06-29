import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface TextTruncateProps {
  text: string;
  maxLength?: number;
  suffix?: string;
  className?: string;
}

function TextTruncate({
  text,
  maxLength = 15,
  suffix = "...",
  className,
  ...props
}: TextTruncateProps) {
  const truncated =
    text && text.length > maxLength ? text.slice(0, maxLength) + suffix : text;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div {...props} className={cn("", className)}>
          {truncated}
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-50">{text}</TooltipContent>
    </Tooltip>
  );
}

TextTruncate.displayName = "TextTruncate";

export default TextTruncate;
