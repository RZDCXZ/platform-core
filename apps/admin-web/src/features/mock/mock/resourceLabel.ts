import { listPartners } from 'src/features/partner';
import { createResourceLabel, CreateResourceLabelDto } from 'src/features/resource-label';

export const cookResourceLabel = async () => {
  const { result } = await listPartners({ limit: 1000 });
  const labels: CreateResourceLabelDto[] = [
    {
      name: '角色头像',
      description: '角色的头像',
      key: 'character_avatar',
      color: '#f50',
      partnerId: result[0].id,
    },
    {
      name: '角色全身图',
      description: '角色的全身图',
      key: 'character_image',
      color: '#2db7f5',
      partnerId: result[0].id,
    },
    {
      name: '作者头像',
      description: '作者的头像，包括角色作者、声音作者等',
      key: 'author_avatar',
      color: '#87d068',
      partnerId: result[0].id,
    },
    {
      name: '原始头像',
      description: '原始头像',
      key: 'original_voice',
      color: '#f50',
      partnerId: result[0].id,
    },
  ];

  await Promise.all(
    labels.map(async (item) =>
      createResourceLabel({
        ...item,
      })
    )
  );
};
