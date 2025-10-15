import { UploadFile } from '@haivivi/pal-sdk-ts';
import { MaterialResource } from '@haivivi/pms-sdk-ts';
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Drawer, Flex, Form, message } from 'antd';
import { useState } from 'react';
import { styled } from 'styled-components';

import { CommonUploader } from 'src/components/uploader';
import { addMaterialResourceBatch } from 'src/features/material';

type EditorValues = {
  files: UploadFile[];
};

export interface MaterialResourceEditorProps {
  materialId: string;
  onClose: () => void;
  onFinish?: () => void;
}

export const MaterialResourceEditor: React.FC<MaterialResourceEditorProps> = ({
  onClose: handleClose,
  materialId,
  onFinish: handleFinish,
}) => {
  const [form] = Form.useForm<EditorValues>();
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = (values: EditorValues) => {
    form
      .validateFields()
      .then(({ files }) => {
        addMaterialResourceBatch(
          materialId,
          files.map((file) => ({ url: file.url, name: file.name }) as MaterialResource)
        )
          .then(() => {
            message.success('添加成功');
            handleClose();
            handleFinish?.();
          })
          .catch((err) => {
            message.error(err.message);
          })
          .finally(() => setLoading(false));
      })
      .catch((err) => console.log(err));
  };

  return (
    <Drawer
      title="添加资源"
      open
      closeIcon={false}
      width={600}
      maskClosable
      onClose={handleClose}
      footer={
        <Flex gap={5} justify="flex-end">
          <Button onClick={() => handleClose()} disabled={loading}>
            取消
          </Button>
          <Button type="primary" loading={loading} onClick={() => handleSubmit(form.getFieldsValue())}>
            提交
          </Button>
        </Flex>
      }
      styles={{ body: { padding: 0 } }}
    >
      <DrawerBox>
        <Form
          disabled={loading}
          form={form}
          style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 18 }}
        >
          <br />
          <Form.Item label="上传资源" name="files" rules={[{ required: true, message: '请上传资源' }]}>
            <CommonUploader dir={uploadPaths.material.resource(materialId)} onlyUrl={false} multiple={true} fileType="file" dragger />
          </Form.Item>
        </Form>
      </DrawerBox>
    </Drawer>
  );
};

const DrawerBox = styled.div`
  height: 100%;
  .label {
    display: flex;
    align-items: center;
    .mark {
      color: red;
    }
  }
`;
