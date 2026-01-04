import { Button, Descriptions, Form, Input, Modal, Typography } from "antd";
import { useState } from "react";
import { styled } from "styled-components";

import { deviceApiErrorMap } from "src/features/pms-device";
import { useApi } from "src/lib/react-api";
import { ApiError, passPmsApiErrors, pms } from "src/services";

type UpdateDeviceProvistionModalProps = {
  onClose: () => void;
  onFinish: () => void;
  title: string;
};

type DeviceResult = {
  sn: string;
  eid: string;
  miitLicenses: string[];
};

type QueryState = {
  result: DeviceResult | null;
  error: string | null;
};

type FormValues = {
  deviceGenRecordId: string;
  imei: string;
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
    let errorMessage = "";

    if (ne.keys) {
      errorMessage = ne.keys.map((key) => ne.message[key]).join(";");
    } else {
      errorMessage = ne.message as string;
    }

    setQueryState({
      result: null,
      error: errorMessage,
    });
  };

  const [{ loading }, updateDeviceProvision] = useApi(pms.provisionDevice, { onSuccess, onFailure });

  const handleSearch = async () => {
    try {
      const values = await form.validateFields();
      const trimmedDeviceGenRecordId = values.deviceGenRecordId.trim();

      // 处理 IMEI 输入，支持换行符和逗号分隔
      const imeiArray = values.imei
        .split(/[\n,]/) // 同时支持换行符和逗号分隔
        .map((imei) => imei.trim())
        .filter((imei) => imei.length > 0);

      // 重置状态
      setQueryState({ result: null, error: null });

      // 调用 API
      updateDeviceProvision({
        deviceGenRecordId: trimmedDeviceGenRecordId,
        body: {
          imei: imeiArray,
        },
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
                message: "请输入批量生成记录 ID",
              },
            ]}
          >
            <Input placeholder="请输入批量生成记录 ID" allowClear disabled={loading} />
          </Form.Item>
          <Form.Item
            name="imei"
            rules={[
              {
                required: true,
                message: "请输入IMEI",
              },
            ]}
          >
            <Input placeholder="请输入 IMEI，多个 IMEI 用英文逗号分割" disabled={loading} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" loading={loading} onClick={handleSearch}>
              查询
            </Button>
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
                <Descriptions.Item label="入网许可号">
                  <Typography.Paragraph copyable={{ text: queryState.result.miitLicenses.join(", ") }}>
                    {queryState.result.miitLicenses.join(", ")}
                  </Typography.Paragraph>
                </Descriptions.Item>
              </>
            ) : (
              <Descriptions.Item>
                <span style={{ color: "#D51E1E" }}>{queryState.error}</span>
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
