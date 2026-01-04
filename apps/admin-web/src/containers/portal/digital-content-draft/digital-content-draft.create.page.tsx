import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, InputNumber, message, Space, Spin } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

import { CommonUploader, MultiSourceUploader, MultiSourceUploadFile } from "src/components/uploader";
import { createDigitalContentDraft, digitalContentDraftApiErrorMap } from "src/features/digital-content-draft";
import { msToParts, partsToMs } from "src/lib/lang/time";
import { ApiError, passPalApiErrors } from "src/services";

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

const DigitalContentDraftCreatePage = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(false);

  const onSuccess = () => {
    message.success("创建成功");
    navigate(`/portal/digital-content-draft`, { replace: true });
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, digitalContentDraftApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => {
        // 针对 cutSuffixMillisec 的错误，分配到三个子字段
        if (key === "audioTrackMetadata.cutSuffixMillisec") {
          ["cutSuffixMin", "cutSuffixSec", "cutSuffixMs"].forEach((subKey, idx) => {
            form.setFields([
              {
                name: ["audioTrackMetadata", subKey],
                errors: [idx === 0 ? ne.message[key] : " "],
              },
            ]);
          });
        } else if (key === "audioTrackMetadata.cutPrefixMillisec") {
          ["cutPrefixMin", "cutPrefixSec", "cutPrefixMs"].forEach((subKey, idx) => {
            form.setFields([
              {
                name: ["audioTrackMetadata", subKey],
                errors: [idx === 0 ? ne.message[key] : " "],
              },
            ]);
          });
        } else {
          form.setFields([{ name: key.split("."), errors: [ne.message[key]] }]);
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
      await createDigitalContentDraft({
        ...values,
        audioTrackMetadata: {
          ...rest,
          cutPrefixMillisec,
          cutSuffixMillisec,
          durationMillisec: audioTrackMetadata.durationMillisec,
        },
        type: "AUDIO_TRACK",
      });
      onSuccess();
    } catch (error) {
      onFailure(error as ApiError);
    } finally {
      setLoading(false);
    }
  };

  const [form] = Form.useForm();

  if (loading) return <Spin />;

  return (
    <>
      <Header>
        <div className="title">{"创建数字内容评审草稿"}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
        >
          <Form.Item label="数字内容名字" name="title">
            <Input placeholder="请输入数字内容名字" allowClear />
          </Form.Item>
          <Form.Item label="封面图" name={["audioTrackMetadata", "coverUrl"]}>
            <CommonUploader dir={uploadPaths.digitalContentDraft.audioTrackMetadata.cover()} maxFiles={1} />
          </Form.Item>

          <Form.Item label="音频" name="url" rules={[{ required: true, message: "请上传音频" }]}>
            <MultiSourceUploader
              onlyUrl={false}
              onError={(error) => {
                message.warning(error);
              }}
              onChange={(newValue: MultiSourceUploadFile) => {
                if (!newValue) return;
                form.setFieldsValue({ url: newValue.url });
                // 新增：获取音频时长
                if (newValue.url) {
                  const audio = new Audio(newValue.url);
                  audio.addEventListener("loadedmetadata", () => {
                    const durationMs = Math.round(audio.duration * 1000);
                    const prev = form.getFieldValue("audioTrackMetadata") || {};
                    const durationParts = msToParts(durationMs);
                    form.setFieldsValue({
                      audioTrackMetadata: {
                        ...prev,
                        durationMillisec: durationMs,
                        durationMin: durationParts.min,
                        durationSec: durationParts.sec,
                        durationMs: durationParts.ms,
                        cutPrefixMin: "00",
                        cutPrefixSec: "00",
                        cutPrefixMs: "000",
                        cutSuffixMin: durationParts.min,
                        cutSuffixSec: durationParts.sec,
                        cutSuffixMs: durationParts.ms,
                      },
                    });
                  });
                }
              }}
              dir={uploadPaths.digitalContentDraft.url()}
              maxFiles={1}
              fileType="audio"
            />
          </Form.Item>
          <Form.Item label="文件名" name={["audioTrackMetadata", "title"]}>
            <Input placeholder="请输入文件名" style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="作者" name={["audioTrackMetadata", "author"]}>
            <Input placeholder="请输入作者" allowClear />
          </Form.Item>
          <Form.Item label="专辑名" name={["audioTrackMetadata", "albumName"]}>
            <Input placeholder="请输入专辑名" allowClear />
          </Form.Item>
          <Form.Item label="发行时间" name={["audioTrackMetadata", "publishTime"]}>
            <Input placeholder="请输入发行时间" allowClear />
          </Form.Item>
          <Form.Item label="风格" name={["audioTrackMetadata", "genre"]}>
            <Input placeholder="请输入风格" allowClear />
          </Form.Item>
          <Form.Item label="总时长" required name={["audioTrackMetadata", "durationMillisec"]}>
            <Space.Compact>
              <Form.Item
                name={["audioTrackMetadata", "durationMin"]}
                rules={[{ required: true, message: "请输入分钟" }]}
                noStyle
              >
                <InputNumber disabled placeholder="分钟" addonAfter="分钟" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={["audioTrackMetadata", "durationSec"]}
                rules={[{ required: true, message: "请输入秒" }]}
                noStyle
              >
                <InputNumber disabled placeholder="秒" addonAfter="秒" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={["audioTrackMetadata", "durationMs"]}
                rules={[{ required: true, message: "请输入毫秒" }]}
                noStyle
              >
                <InputNumber disabled placeholder="毫秒" addonAfter="毫秒" max={999} min={0} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
          <Form.Item label="播放开始时间" required>
            <Space.Compact>
              <Form.Item
                name={["audioTrackMetadata", "cutPrefixMin"]}
                rules={[{ required: true, message: "请输入分钟" }]}
                noStyle
              >
                <InputNumber placeholder="分钟" addonAfter="分钟" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={["audioTrackMetadata", "cutPrefixSec"]}
                rules={[{ required: true, message: "请输入秒" }]}
                noStyle
              >
                <InputNumber placeholder="秒" addonAfter="秒" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={["audioTrackMetadata", "cutPrefixMs"]}
                rules={[{ required: true, message: "请输入毫秒" }]}
                noStyle
              >
                <InputNumber placeholder="毫秒" addonAfter="毫秒" max={999} min={0} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
          <Form.Item label="播放结束时间" required>
            <Space.Compact>
              <Form.Item
                name={["audioTrackMetadata", "cutSuffixMin"]}
                rules={[{ required: true, message: "请输入分钟" }]}
                noStyle
              >
                <InputNumber placeholder="分钟" addonAfter="分钟" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={["audioTrackMetadata", "cutSuffixSec"]}
                rules={[{ required: true, message: "请输入秒" }]}
                noStyle
              >
                <InputNumber placeholder="秒" addonAfter="秒" max={59} min={0} />
              </Form.Item>
              <Form.Item
                name={["audioTrackMetadata", "cutSuffixMs"]}
                rules={[{ required: true, message: "请输入毫秒" }]}
                noStyle
              >
                <InputNumber placeholder="毫秒" addonAfter="毫秒" max={999} min={0} />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
          <Form.Item label="歌词" name={["audioTrackMetadata", "lyrics"]}>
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
                  navigate(`/portal/digital-content-draft`, { replace: true });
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

export default DigitalContentDraftCreatePage;
