import { Button, DatePicker, Form, Input, InputNumber, message, Space, Spin } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import { CommonUploader } from 'src/components/uploader';
import {
  DigitalContentDraft,
  digitalContentDraftApiErrorMap,
  getDigitalContentDraft,
  updateDigitalContentDraft,
} from 'src/features/digital-content-draft';
import { msToParts, msToTimeString, partsToMs } from 'src/lib/lang/time';
import { ApiError, passPalApiErrors } from 'src/services';

const Header = styled.div`
  width: calc(100% + 48px);
  margin: -24px -24px 24px -24px;
  padding: 24px;
  background-color: white;
  .title {
    font-size: 20px;
    font-weight: 650;
  }
`;

const Body = styled.div`
  width: 100%;
  background: white;
  padding: 24px;
  display: flex;
  justify-content: center;
`;

const DigitalContentDraftEditorPage = () => {
  const navigate = useNavigate();
  const params = useParams();
  const [data, setData] = useState<DigitalContentDraft>();

  const [loading, setLoading] = useState<boolean>(false);

  const getDigitalContentDraftDetail = async () => {
    setLoading(true);
    const res = await getDigitalContentDraft(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getDigitalContentDraftDetail();
  }, []);

  const onSuccess = () => {
    message.success('编辑成功');
    navigate(`/portal/digital-content-draft/${params.id}`, { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, digitalContentDraftApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => {
        // 针对 cutSuffixMillisec 的错误，分配到三个子字段
        if (key === 'audioTrackMetadata.cutSuffixMillisec') {
          ['cutSuffixMin', 'cutSuffixSec', 'cutSuffixMs'].forEach((subKey, idx) => {
            form.setFields([
              {
                name: ['audioTrackMetadata', subKey],
                errors: [idx === 0 ? ne.message[key] : ' '],
              },
            ]);
          });
        } else if (key === 'audioTrackMetadata.cutPrefixMillisec') {
          ['cutPrefixMin', 'cutPrefixSec', 'cutPrefixMs'].forEach((subKey, idx) => {
            form.setFields([
              {
                name: ['audioTrackMetadata', subKey],
                errors: [idx === 0 ? ne.message[key] : ' '],
              },
            ]);
          });
        } else {
          form.setFields([{ name: key.split('.'), errors: [ne.message[key]] }]);
        }
      });
    } else {
      message.error(ne.message as string);
    }
  };

  const handleFinished = async (values: any) => {
    const { audioTrackMetadata } = values;
    // 组装毫秒数
    const cutPrefixMillisec = partsToMs(
      audioTrackMetadata?.cutPrefixMin,
      audioTrackMetadata?.cutPrefixSec,
      audioTrackMetadata?.cutPrefixMs
    );
    const cutSuffixMillisec = partsToMs(
      audioTrackMetadata?.cutSuffixMin,
      audioTrackMetadata?.cutSuffixSec,
      audioTrackMetadata?.cutSuffixMs
    );
    // 解构去除多余字段
    const { cutPrefixMin, cutPrefixSec, cutPrefixMs, cutSuffixMin, cutSuffixSec, cutSuffixMs, ...rest } =
      audioTrackMetadata;

    try {
      await updateDigitalContentDraft(params.id, {
        ...values,
        audioTrackMetadata: {
          ...rest,
          cutPrefixMillisec,
          cutSuffixMillisec,
          durationMillisec: data.audioTrackMetadata.durationMillisec,
        },
      });
      onSuccess();
    } catch (error) {
      onFailure(error as ApiError);
    }
  };
  const cutPrefixParts = msToParts(data?.audioTrackMetadata?.cutPrefixMillisec);
  const cutSuffixParts = msToParts(data?.audioTrackMetadata?.cutSuffixMillisec);
  const [form] = Form.useForm();

  if (loading || !data) return <Spin />;

  const initialValue = {
    ...data,
    audioTrackMetadata: {
      ...data.audioTrackMetadata,
      cutPrefixMin: cutPrefixParts.min,
      cutPrefixSec: cutPrefixParts.sec,
      cutPrefixMs: cutPrefixParts.ms,
      cutSuffixMin: cutSuffixParts.min,
      cutSuffixSec: cutSuffixParts.sec,
      cutSuffixMs: cutSuffixParts.ms,
      publishTime: data.audioTrackMetadata.publishTime ? dayjs(data.audioTrackMetadata.publishTime) : undefined,
    },
  };
  return (
    <>
      <Header>
        <div className="title">{'编辑数字内容评审'}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValue}
        >
          <Form.Item label="数字内容名字" name="title">
            <Input placeholder="请输入数字内容名字" allowClear />
          </Form.Item>
          <Form.Item label="封面图" name={['audioTrackMetadata', 'coverUrl']}>
            <CommonUploader dir="digital-content-draft" maxFiles={1} />
          </Form.Item>

          <Form.Item label="文件名" name={['audioTrackMetadata', 'title']}>
            <Input placeholder="请输入文件名" allowClear />
          </Form.Item>

          <Form.Item label="作者" name={['audioTrackMetadata', 'author']}>
            <Input placeholder="请输入作者" allowClear />
          </Form.Item>

          <Form.Item label="专辑名" name={['audioTrackMetadata', 'albumName']}>
            <Input placeholder="请输入专辑名" allowClear />
          </Form.Item>
          <Form.Item label="发行时间" name={['audioTrackMetadata', 'publishTime']}>
            <DatePicker placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="风格" name={['audioTrackMetadata', 'genre']}>
            <Input placeholder="请输入风格" allowClear />
          </Form.Item>
          <Form.Item label="总时长" name={['audioTrackMetadata', 'durationMillisec']}>
            {msToTimeString(data?.audioTrackMetadata?.durationMillisec)}
          </Form.Item>
          <Form.Item label="播放开始时间" required>
            <Space.Compact>
              <Form.Item
                name={['audioTrackMetadata', 'cutPrefixMin']}
                rules={[{ required: true, message: '请输入分钟' }]}
                noStyle
              >
                <InputNumber placeholder="分钟" addonAfter="分钟" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={['audioTrackMetadata', 'cutPrefixSec']}
                rules={[{ required: true, message: '请输入秒' }]}
                noStyle
              >
                <InputNumber placeholder="秒" addonAfter="秒" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={['audioTrackMetadata', 'cutPrefixMs']}
                rules={[{ required: true, message: '请输入毫秒' }]}
                noStyle
              >
                <InputNumber placeholder="毫秒" addonAfter="毫秒" max={999} min={0} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
          <Form.Item label="播放结束时间" required>
            <Space.Compact>
              <Form.Item
                name={['audioTrackMetadata', 'cutSuffixMin']}
                rules={[{ required: true, message: '请输入分钟' }]}
                noStyle
              >
                <InputNumber placeholder="分钟" addonAfter="分钟" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={['audioTrackMetadata', 'cutSuffixSec']}
                rules={[{ required: true, message: '请输入秒' }]}
                noStyle
              >
                <InputNumber placeholder="秒" addonAfter="秒" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={['audioTrackMetadata', 'cutSuffixMs']}
                rules={[{ required: true, message: '请输入毫秒' }]}
                noStyle
              >
                <InputNumber placeholder="毫秒" addonAfter="毫秒" max={999} min={0} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
          <Form.Item label="歌词" name={['audioTrackMetadata', 'lyrics']}>
            <Input.TextArea placeholder="请输入歌词" rows={6} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
              </Button>

              <Button
                disabled={loading}
                type="default"
                danger
                onClick={() => {
                  navigate(`/portal/digital-content-draft/${params.id}`, { replace: true });
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
};

export default DigitalContentDraftEditorPage;
