import { CharacterType, CreateCharacterDto } from "@haivivi/pal-sdk-ts";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, ColorPicker, Form, Input, InputNumber, message, Space, Spin } from "antd";
import { Color } from "antd/es/color-picker";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import EditModal, { EditFormItem, EditModalInput } from "src/components/edit-modal";
import ErrorBoundary from "src/components/error-boundary";
import { CommonUploader, MediaAssetsUploader } from "src/components/uploader";
import { characterApiErrorMap, CharacterTagSelect, CharacterTypeSelect, useCharacter } from "src/features/character";
import { DeviceSeriesNoSelect } from "src/features/device-series";
import { GenderRadio } from "src/features/gender";
import { TunedLLMSelect } from "src/features/tuned-llm";
import { VoiceSelect } from "src/features/voice";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { validateInteger } from "src/lib/validate";
import { ApiError, pal, passPalApiErrors } from "src/services";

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

interface State {
  editModalInput?: EditModalInput & { custom?: string };
}

const reducers = {
  setEditModalInput: (state: State, record: EditModalInput) => {
    state.editModalInput = record;
  },
};

const CharacterEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const initState: State = {
    editModalInput: undefined,
  };

  const [state, dispatch] = useSlice(reducers, initState);

  const isEdit = !location.pathname.endsWith("new");

  const [{ result: character, fetched, error }] = useCharacter(params.id);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/pal/setting/characters/characters/${params.id}`, { replace: true });
    } else {
      navigate("/pal/setting/characters/characters", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, characterApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createCharacter] = useApi(pal.createCharacter, { onSuccess, onFailure });
  const [updateState, updateCharacter] = useApi(pal.updateCharacter, { onSuccess, onFailure });

  const handleFinished = (values: CreateCharacterDto) => {
    if (isEdit) {
      updateCharacter({
        characterId: params.id,
        body: { ...values, displayOrder: values.displayOrder || 0, mediaAssets: form.getFieldValue(["mediaAssets"]) },
      });
    } else {
      createCharacter({
        body: { ...values, displayOrder: values.displayOrder || 0, mediaAssets: form.getFieldValue(["mediaAssets"]) },
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="角色" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit
    ? {
        ...character,
        tunedLLMId: character?.tunedLLM?.id,
        voiceId: character?.voice?.id,
        tagIds: character?.tags?.map((item) => item.id),
        displayOrder: character?.displayOrder || 0,
      }
    : {
        type: CharacterType.IP,
        displayOrder: 0,
      };

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑角色" : "创建角色"}</div>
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
          <Form.Item label="角色类型" name="type" rules={[{ required: true, message: "请选择角色类型" }]}>
            <CharacterTypeSelect placeholder="请选择角色类型" />
          </Form.Item>

          <Form.Item label="角色名" name="name" rules={[{ required: true, message: "请填写角色名" }]}>
            <Input placeholder="请填写角色名" />
          </Form.Item>

          <Form.Item
            label="系列"
            name="series"
            rules={[
              { required: true, message: "请选择系列" },
              { validator: validateInteger, message: "请输入整数" },
            ]}
          >
            <DeviceSeriesNoSelect placeholder="请选择系列" mode="tags" />
          </Form.Item>

          <Form.Item label="角色性别" name="gender" rules={[{ required: true, message: "请选择角色性别" }]}>
            <GenderRadio />
          </Form.Item>
          <Form.Item label="自定义性别" name="genderString">
            <Input placeholder="请填写自定义性别" />
          </Form.Item>

          <EditFormItem
            field="story"
            label="角色故事"
            onClick={(value: string) => dispatch.setEditModalInput({ title: "角色故事", text: value, custom: "story" })}
          />

          <EditFormItem
            field="prompt"
            label="角色提示词"
            onClick={(value: string) =>
              dispatch.setEditModalInput({ title: "角色提示词", text: value, custom: "prompt" })
            }
          />

          <Form.Item label="角色年龄" name="age">
            <InputNumber placeholder="请填写角色年龄" style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="自定义年龄" name="ageString">
            <Input placeholder="请填写自定义年龄" />
          </Form.Item>

          <Form.Item label="角色头像" name="avatar" rules={[{ required: true, message: "请上传角色头像" }]}>
            <CommonUploader dir={uploadPaths.character.avatar(isEdit ? params.id : undefined)} maxFiles={1} />
          </Form.Item>

          <Form.Item label="肖像图" name="portraitPhotoUrl" rules={[{ required: true, message: "请上传肖像图" }]}>
            <CommonUploader dir={uploadPaths.character.portraitPhoto(isEdit ? params.id : undefined)} maxFiles={1} />
          </Form.Item>

          <Form.Item label="背景色" name="bgColor" rules={[{ required: true, message: "请选择背景色" }]}>
            <ColorPicker onChange={(color: Color) => form.setFieldValue("bgColor", color.toHexString())} showText />
          </Form.Item>

          <Form.Item label="角色介绍" name="intro" rules={[{ required: true, message: "请填写角色介绍" }]}>
            <Input.TextArea placeholder="请填写角色介绍" rows={4} />
          </Form.Item>
          <Form.Item label="搜索关键字" name="keywords">
            <Input placeholder="请填写搜索关键字" />
          </Form.Item>
          <Form.Item label="角色标签" name="tagIds" rules={[{ required: true, message: "请选择角色标签" }]}>
            <CharacterTagSelect mode="multiple" style={{ width: "100%" }} placeholder="请选择角色标签" />
          </Form.Item>

          <Form.Item label="预训练大模型" name="tunedLLMId" rules={[{ required: true, message: "请选择预训练大模型" }]}>
            <TunedLLMSelect placeholder="请选择预训练大模型" />
          </Form.Item>

          <Form.Item label="声音资源" name="voiceId" rules={[{ required: true, message: "请选择声音资源" }]}>
            <VoiceSelect placeholder="请选择声音资源" />
          </Form.Item>

          <Form.Item
            label="创作者"
            name={["designer", "name"]}
            rules={[{ required: true, message: "请填写角色创作者" }]}
          >
            <Input placeholder="请填写角色创作者" />
          </Form.Item>

          <Form.Item
            label="创作者头像"
            name={["designer", "avatar"]}
            rules={[{ required: true, message: "请上传角色创作者头像" }]}
          >
            <CommonUploader dir={uploadPaths.character.designer.avatar(isEdit ? params.id : undefined)} maxFiles={1} />
          </Form.Item>

          <Form.Item
            label="动画作者"
            name={["animator", "name"]}
            rules={[{ required: true, message: "请填写动画作者" }]}
          >
            <Input placeholder="请填写动画作者" />
          </Form.Item>

          <Form.Item
            label="动画作者头像"
            name={["animator", "avatar"]}
            rules={[{ required: true, message: "请上传动画作者头像" }]}
          >
            <CommonUploader dir={uploadPaths.character.animator.avatar(isEdit ? params.id : undefined)} maxFiles={1} />
          </Form.Item>

          <Form.Item label="扩展参数" name="parameter">
            <Input.TextArea placeholder="请填写扩展参数" rows={4} />
          </Form.Item>

          <Form.Item label="展示顺序" name="displayOrder">
            <InputNumber style={{ minWidth: 150 }} placeholder="请填写展示顺序" />
          </Form.Item>
          <MediaAssetsUploader
            dir={uploadPaths.character.mediaAsset.avatar(params.id)}
            label="头像"
            fieldName={["mediaAssets", "avatar"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.character.mediaAsset.advertiseAvatar(params.id)}
            label="广告头像"
            fieldName={["mediaAssets", "advertiseAvatar"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.character.mediaAsset.portrait(params.id)}
            label="肖像图"
            fieldName={["mediaAssets", "portrait"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.character.mediaAsset.background(params.id)}
            label="背景"
            fieldName={["mediaAssets", "background"]}
            form={form}
          />
          <Form.Item label="布局" name="layout">
            <Input placeholder="请填写布局信息" />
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
                  if (isEdit) {
                    navigate(`/pal/setting/characters/characters/${params.id}`, { replace: true });
                  } else {
                    navigate("/pal/setting/characters/characters", { replace: true });
                  }
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
      {state.editModalInput && (
        <EditModal
          rules={[{ required: true, message: "请填写" }]}
          input={state.editModalInput}
          onClose={() => {
            dispatch.setEditModalInput(undefined);
          }}
          onOk={(input) => {
            const { custom } = state.editModalInput;
            form.setFieldValue(custom, input);
            dispatch.setEditModalInput(undefined);
          }}
        />
      )}
    </>
  );
};

export default CharacterEditorPage;
