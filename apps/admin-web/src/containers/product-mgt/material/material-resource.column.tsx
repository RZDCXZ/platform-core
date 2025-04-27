import { MaterialResource } from '@haivivi/pms-sdk-ts';
import { Button, Flex, Image, Popconfirm } from 'antd';
import fileSaver from 'file-saver';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

const imageExt = ['jpeg', 'gif', 'png', 'png', 'svg', 'bmp', 'ico', 'jpg', 'webp'];
const isImage = (name: string, mimetype?: string) => {
  return imageExt.some((e) => name?.toLowerCase().endsWith(`.${e}`)) || mimetype?.startsWith('image/');
};

export const getMaterialResourceColumns = ({
  onRemove,
}: {
  onRemove: (resource: MaterialResource) => void;
}): AdColumnsType<MaterialResource> => [
  {
    title: '文件',
    render: (_, resource: MaterialResource) => (
      <Flex wrap="nowrap" align="center" gap="small">
        {isImage(resource.name) ? (
          <Image
            className="fit-contain"
            preview={false}
            width={40}
            height={40}
            src={resource.url}
            alt={resource.name}
          />
        ) : (
          <span style={{ width: '40px', height: '40px', background: '#ccc' }}></span>
        )}
        <div style={{ whiteSpace: 'nowrap' }}>{resource.name}</div>
        <Button
          onClick={() => {
            fileSaver.saveAs(resource.url, resource.name);
          }}
          type="link"
        >
          下载
        </Button>
      </Flex>
    ),
  },
  {
    title: '上传日期',
    dataIndex: 'createAt',
    compute: ymdhms,
  },
  {
    title: '操作',
    render: (record) => (
      <Popconfirm title="你确定要删除这个资源吗？" onConfirm={() => onRemove(record)}>
        <Button type="link" danger style={{ padding: 0 }}>
          删除
        </Button>
      </Popconfirm>
    ),
  },
];
