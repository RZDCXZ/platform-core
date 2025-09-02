import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { type Character } from "@/features/character";
import { useToast } from "@/hooks/use-toast";

import { deleteCharacterAction } from "./action";

interface DeleteCharacterModalProps {
  character: Character | undefined;
  onClose: () => void;
}

export function DeleteCharacterModal({
  character,
  onClose,
}: DeleteCharacterModalProps) {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    if (character) {
      setIsLoading(true);
      try {
        const response = await deleteCharacterAction(character.id);
        if (response.success) {
          toaster.success("角色删除成功");
          onClose();
        } else {
          toaster.error(response.message || "角色删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <AlertDialog open={!!character}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 break-all border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除角色 <b>{character?.name}</b>
          。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
            onClick={handleDelete}
          >
            {isLoading ? (
              <Loader2 size={16} className="size-4 animate-spin" />
            ) : (
              <Check size={16} className="size-4" />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
            onClick={onClose}
          >
            <X size={16} className="size-4" />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
