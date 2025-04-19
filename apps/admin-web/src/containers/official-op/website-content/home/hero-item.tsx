import { Button, Form, Input } from 'antd';
import { isEqual } from 'lodash';
import React, { useContext, useEffect } from 'react';

import { HomeContext } from 'src/containers/official-op/website-content/context';
import LanguageSelector from 'src/containers/official-op/website-content/language-selector';
import { langOptions } from 'src/features/website-content';

export function HomeHeroItem() {
  const { contents, upsertHomeContent, selectedlang, setSelectedlang } = useContext(HomeContext);
  const [disabled, setDisabled] = React.useState(true);
  const [form] = Form.useForm();

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleChange = (_, values) => {
    const showDatas = contents.find((content) => content.langCode === selectedlang)?.hero || {};
    setDisabled(isEqual(values, showDatas));
  };

  const handleFinished = (values) => {
    upsertHomeContent({
      langCode: selectedlang,
      body: {
        hero: values,
      },
    });
  };

  useEffect(() => {
    const values = contents.find((content) => content.langCode === selectedlang)?.hero || {};

    form.resetFields();
    form.setFieldsValue(values);
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">弹窗播放视频</div>
        <LanguageSelector
          className="content-top-lang"
          defaultValue={selectedlang}
          options={langOptions}
          onChange={onChange}
        />
      </div>
      <Form
        form={form}
        style={{ width: 600 }}
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
        onFinish={handleFinished}
        onValuesChange={handleChange}
      >
        <Form.Item label="弹窗视频地址" name="videoUrl">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 4 }}>
          <Button type="primary" htmlType="submit" disabled={disabled}>
            保存
          </Button>
        </Form.Item>
      </Form>
    </>
  );
}
