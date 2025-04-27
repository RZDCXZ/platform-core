import { toast, type ExternalToast } from "sonner";

const useToast = () => {
  const show = (message: string, options?: ExternalToast) => {
    toast(message, options);
  };

  const showSuccess = (message: string, options?: ExternalToast) => {
    toast.success(message, options);
  };

  const showError = (message: string, options?: ExternalToast) => {
    toast.error(message, options);
  };

  return {
    show,
    success: showSuccess,
    error: showError,
  };
};

export { useToast };
