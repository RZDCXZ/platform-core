'use client';

import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { createResourceLabelAction } from '@/app/(admin)/resources/labels/action';
import { createHookedContext } from '@/hooks/create-hooked-context';
import { useToast } from '@/hooks/use-toast';
import { routes } from '@/lib/routes';

const createResourceLabelSchema = z.object({
  name: z.string().min(1, '标签名不能为空'),
  key: z.string(),
  description: z.string().optional(),
  color: z.string().optional(),
  partnerId: z.string().trim().min(1, { message: 'partner不能为空' }),
});

type CreateResourceLabelSchema = z.infer<typeof createResourceLabelSchema>;

const useHook = ({ id }: { id: string }) => {
  const router = useRouter();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const { control, handleSubmit, setError } =
    useForm<CreateResourceLabelSchema>({
      resolver: zodResolver(createResourceLabelSchema),
      defaultValues: {
        name: '',
        key: '',
        description: '',
        color: '',
        partnerId: id,
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof CreateResourceLabelSchema, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        ...(data.color ? {} : { color: undefined }),
        ...(data.key ? {} : { key: undefined }),
      };
      const response = await createResourceLabelAction(submitData);
      if (response.success && response.data) {
        toaster.success('标签创建成功');
        router.push(routes.apps.resourceLabels.show.path(response.data.id));
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || '标签创建失败');
      }
    } catch (error) {
      toaster.error('标签创建失败');
    } finally {
      setIsLoading(false);
    }
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    control,
    onSubmit,
    handleCancel,
    isLoading,
  };
};

const [useCreateResourceLabel, CreateResourceLabelProvider] =
  createHookedContext(useHook);

export { useCreateResourceLabel, CreateResourceLabelProvider };
