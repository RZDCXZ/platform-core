import { CreateVirtualDeviceDto, VirtualDevice } from '@haivivi/pal-sdk-ts';
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, DatePicker, Form, Input, message, Space, Spin } from 'antd';
import { useForm } from 'antd/es/form/Form';
import dayjs from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import EditModal, { EditFormItem, EditModalInput } from 'src/components/edit-modal';
import ErrorBoundary from 'src/components/error-boundary';
import { CommonUploader } from 'src/components/uploader/common-uploader';
import { CharacterSelect, PresetPromptsSelect } from 'src/features/character';
import { ChatTopicSelect } from 'src/features/chat-topic';
import { GenderRadio } from 'src/features/gender';
import { AsyncUserSelect } from 'src/features/pal-user';
import { BooleanSelector, FamilyMemberRelationshipSelector, GenderSelector } from 'src/features/pal-virtual-device';
import { useVirtualDevice, virtualDeviceApiErrorMap } from 'src/features/virtual-device';
import { VoiceSelect } from 'src/features/voice';
import { useSearch } from 'src/hook/search';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { ApiError, pal, passPalApiErrors } from 'src/services';

interface State {
  editModalInput?: EditModalInput & { custom?: string };
}

const reducers = {
  setEditModalInput: (state: State, record: EditModalInput) => {
    state.editModalInput = record;
  },
};

const VirtualDeviceEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [search] = useSearch<{ uid?: string }>();

  const initState: State = {
    editModalInput: undefined,
  };
  const [state, dispatch] = useSlice(reducers, initState);

  const [{ result: virtualDevice, fetched, error }] = useVirtualDevice(id);

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/pal/virtual-devices/${id}`, { replace: true });
    } else {
      navigate('/pal/virtual-devices', { replace: true });
    }
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, virtualDeviceApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createVirtualDevice] = useApi(pal.createVirtualDevice, { onSuccess, onFailure });
  const [updateState, updateVirtualDevice] = useApi(pal.updateVirtualDevice, { onSuccess, onFailure });

  const handleFinished = (values: CreateVirtualDeviceDto) => {
    if (isEdit) {
      updateVirtualDevice({
        virtualDeviceId: id,
        body: values,
      });
    } else {
      createVirtualDevice({
        body: values,
      });
    }
  };

  const [form] = useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="虚拟设备" />;
    }
  }
  console.log(uploadPaths.virtualDevice.child.avatar(
                isEdit ? virtualDevice?.id : undefined
              ));

  const loading = createState.loading || updateState.loading;
  const initialValue: VirtualDevice & any = isEdit
    ? {
        ...virtualDevice,
        presetPromptIds: virtualDevice?.presetPrompts?.map((item) => item.id),
        child: {
          ...virtualDevice?.child,
          birthday: virtualDevice?.child?.birthday && dayjs(virtualDevice?.child?.birthday),
        },
      }
    : search;

  return (
    <div>
      <Header>
        <div className="title">{isEdit ? '编辑虚拟设备' : '创建虚拟设备'}</div>
      </Header>
      <Body>
        <Form
          form={form}
          initialValues={initialValue}
          disabled={loading}
          onFinish={handleFinished}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="on"
          style={{ width: 800 }}
        >
          <Form.Item
            label="所属用户"
            name="uid"
            valuePropName="value"
            rules={[{ required: true, message: '请选择用户' }]}
          >
            <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" />
          </Form.Item>
          <Form.Item label="角色" name="characterId">
            <CharacterSelect placeholder="请选择" />
          </Form.Item>
          {isEdit ? (
            <Form.Item label="聊天主题" name="chatTopicId">
              <ChatTopicSelect placeholder="请选择" />
            </Form.Item>
          ) : null}

          <Form.Item label="角色性别" name="gender">
            <GenderRadio />
          </Form.Item>
          <EditFormItem
            field="story"
            label="角色故事"
            onClick={(value: string) => dispatch.setEditModalInput({ title: '角色故事', text: value, custom: 'story' })}
            required={false}
          />
          <Form.Item label="声音资源" name="voiceId">
            <VoiceSelect placeholder="请选择声音资源" />
          </Form.Item>

          <Form.Item label="预设提示词" name="presetPromptIds">
            <PresetPromptsSelect placeholder="请选择" />
          </Form.Item>
          <Form.Item label="自定义提示词" name="prompt">
            <Input.TextArea rows={4} placeholder="请输入" />
          </Form.Item>
          <Form.Item label="玩具名" name="name">
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="儿童姓名" name={['child', 'name']}>
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="儿童头像" name={['child', 'avatarUrl']}>
            <CommonUploader
              dir={uploadPaths.virtualDevice.child.avatar(
                isEdit ? virtualDevice?.id : undefined
              )}
              maxFiles={1}
            />
          </Form.Item>

          <Form.Item label="儿童生日" name={['child', 'birthday']}>
            <DatePicker
              placeholder="请选择"
              disabledDate={(current) => {
                return current && current >= dayjs().startOf('day');
              }}
            />
          </Form.Item>
          <Form.Item label="儿童性别" name={['child', 'gender']}>
            <GenderSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="与儿童关系" name={['child', 'relationship']}>
            <FamilyMemberRelationshipSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="回复使用语言" name={['chatSettings', 'replyLanguage']}>
            <Input placeholder="请输入回复使用语言" />
          </Form.Item>
          <Form.Item
            label="回复速度系数"
            name={['chatSettings', 'replySpeedFactor']}
            normalize={(value) => (value === '' || value == null ? undefined : value)} // 将空值转为 undefined
            // rules={[
            //   {
            //     type: 'number',
            //     transform: (value) => (value ? parseFloat(value) : undefined),
            //     message: '请输入0.5-2之间到数字',
            //   },
            // ]}
          >
            <Input placeholder="请输入速度系数" />
          </Form.Item>
          <Form.Item label="连网搜索开启状态" name={['chatSettings', 'automaticSearchInternet']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音点播音频" name={['chatSettings', 'voicePlayAudio']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音点播专辑" name={['chatSettings', 'voicePlayAlbum']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音切换角色" name={['chatSettings', 'voiceSwitchCharacter']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音切换聊天主题" name={['chatSettings', 'voiceSwitchChatTopic']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音控制设备" name={['chatSettings', 'voiceControlDevice']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音修改回复参数" name={['chatSettings', 'autoChangeReplyParams']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="咿呀学语模式" name={['chatSettings', 'babblingMode']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="语音自动更新使用者信息" name={['chatSettings', 'autoUpdateSpeakerInfo']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="不生成周报" name={['privacySettings', 'notGenerateWeeklyReport']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="不长期保存聊天记录" name={['privacySettings', 'notLongTermSaveChatHistory']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="不生成称号" name={['privacySettings', 'notGenerateEpithet']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>
          <Form.Item label="不计算评分" name={['privacySettings', 'notCalculateScores']}>
            <BooleanSelector placeholder="请选择" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
              </Button>
              <Button
                type="default"
                onClick={() => {
                  // go back
                  if (isEdit) {
                    navigate(`/pal/virtual-devices/${id}`, { replace: true });
                  } else {
                    navigate('/pal/virtual-devices', { replace: true });
                  }
                }}
                disabled={loading}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
      {state.editModalInput && (
        <EditModal
          rules={[{ required: true, message: '请填写' }]}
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
    </div>
  );
};

export default VirtualDeviceEditorPage;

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
