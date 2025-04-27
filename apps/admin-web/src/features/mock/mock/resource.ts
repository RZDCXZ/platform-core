import { listPartners } from 'src/features/partner';
import { createResource, CreateResourceDto } from 'src/features/resource';

export const cookResource = async () => {
  const { result } = await listPartners({ limit: 1000 });
  const resources: CreateResourceDto[] = [
    {
      name: '角色头像',
      url: 'https://img.daisyui.com/images/stock/photo-1559703248-dcaaec9fab78.webp',
      contentType: 'image/png',
      labelIds: [],
      partnerId: result[0].id,
      key: 'character_avatar',
    },
    {
      name: '角色全身图',
      url: 'https://img.daisyui.com/images/stock/photo-1565098772267-60af42b81ef2.webp',
      contentType: 'image/png',
      labelIds: [],
      partnerId: result[0].id,
      key: 'character_image',
    },
    {
      name: '作者头像',
      url: 'https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp',
      contentType: 'image/png',
      labelIds: [],
      partnerId: result[0].id,
      key: 'author_avatar',
    },
    {
      name: '原始头像',
      url: 'https://img.daisyui.com/images/stock/photo-1567653418876-5bb0e566e1c2.webp',
      contentType: 'image/png',
      labelIds: [],
      partnerId: result[0].id,
      key: 'original_voice',
    },
  ];

  await Promise.all(
    resources.map(async (item) =>
      createResource({
        ...item,
      })
    )
  );
};
