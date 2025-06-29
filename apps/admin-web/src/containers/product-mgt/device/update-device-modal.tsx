import { Button, Descriptions, Form, Input, Modal, Typography } from 'antd';
import { useState } from 'react';
import { styled } from 'styled-components';

import { deviceApiErrorMap } from 'src/features/pms-device';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPmsApiErrors, pms } from 'src/services';

type UpdateDeviceProvistionModalProps = {
  onClose: () => void;
  onFinish: () => void;
  title: string;
};

type DeviceResult = {
  sn: string;
  eid: string;
};

type QueryState = {
  result: DeviceResult | null;
  error: string | null;
};

type FormValues = {
  deviceGenRecordId: string;
};

export const UpdateDeviceProvistionModal = ({ onClose, onFinish, title }: UpdateDeviceProvistionModalProps) => {
  const [form] = Form.useForm<FormValues>();
  const [queryState, setQueryState] = useState<QueryState>({
    result: null,
    error: null,
  });

  const onSuccess = (data: DeviceResult) => {
    setQueryState({
      result: data,
      error: null,
    });
    onFinish(); // 刷新主列表
  };

  const onFailure = (error: ApiError) => {
    const ne = passPmsApiErrors(error, deviceApiErrorMap);
    let errorMessage = '';

    if (ne.keys) {
      errorMessage = ne.keys.map((key) => ne.message[key]).join(';');
    } else {
      errorMessage = ne.message as string;
    }

    setQueryState({
      result: null,
      error: errorMessage,
    });
  };

  const [{ loading }, updateDeviceProvistion] = useApi(pms.updateDeviceProvistion, { onSuccess, onFailure });

  const handleSearch = async () => {
    try {
      const values = await form.validateFields();
      const trimmedValue = values.deviceGenRecordId.trim();

      // 重置状态
      setQueryState({ result: null, error: null });

      // 调用 API
      updateDeviceProvistion({
        deviceGenRecordId: trimmedValue,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const hasQueried = queryState.result !== null || queryState.error !== null;

  return (
    <Modal open={true} onCancel={onClose} title={title} footer={null} width={600}>
      <Container>
        <Form form={form} layout="vertical">
          <Form.Item
            name="deviceGenRecordId"
            rules={[
              {
                required: true,
                message: '请输入批量生成记录 ID',
              },
            ]}
          >
            <Input.Search
              placeholder="请输入批量生成记录 ID，点击查询获取一个设备的信息"
              onSearch={handleSearch}
              enterButton={
                <Button type="primary" loading={loading}>
                  查询
                </Button>
              }
              allowClear
              disabled={loading}
            />
          </Form.Item>
        </Form>

        {hasQueried && (
          <Descriptions title="查询结果" column={1} style={{ marginTop: 16 }}>
            {queryState.result ? (
              <>
                <Descriptions.Item label="设备 SN">
                  <Typography.Paragraph copyable={{ text: queryState.result.sn }}>
                    {queryState.result.sn}
                  </Typography.Paragraph>
                </Descriptions.Item>
                <Descriptions.Item label="设备 EID">
                  <Typography.Paragraph copyable={{ text: queryState.result.eid }}>
                    {queryState.result.eid}
                  </Typography.Paragraph>
                </Descriptions.Item>
              </>
            ) : (
              <Descriptions.Item>
                <span style={{ color: '#D51E1E' }}>{queryState.error}</span>
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Container>
    </Modal>
  );
};

const Container = styled.div`
  padding: 32px 0 12px 0;
`;
