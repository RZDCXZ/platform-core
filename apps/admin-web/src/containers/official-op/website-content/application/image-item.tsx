import { Button, Form, Input } from 'antd';
import { isEqual } from 'lodash';
import React, { useContext, useEffect } from 'react';

import { ApplicationContext } from 'src/containers/official-op/website-content/context';
import LanguageSelector from 'src/containers/official-op/website-content/language-selector';
import { langOptions } from 'src/features/website-content';

export function ApplicationImageItem() {
  const { contents, upsertApplicationContent, selectedlang, setSelectedlang } = useContext(ApplicationContext);
  const [disabled, setDisabled] = React.useState(true);
  const [form] = Form.useForm();

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleChange = (_, values) => {
    const showDatas = contents.find((content) => content.langCode === selectedlang)?.image || {};
    setDisabled(isEqual(values, showDatas));
  };

  const handleFinished = (values) => {
    upsertApplicationContent({
      langCode: selectedlang,
      body: {
        image: values,
      },
    });
  };

  useEffect(() => {
    const values = contents.find((content) => content.langCode === selectedlang)?.image || {};

    form.resetFields();
    form.setFieldsValue(values);
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">配图</div>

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
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        onFinish={handleFinished}
        onValuesChange={handleChange}
      >
        <Form.Item label="右上图片地址（网页端）" name="progressImageWebUrl">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="左下图片地址（网页端）" name="conversationImageWebUrl">
          <Input placeholder="请输入" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>建议尺寸：630*450</div>
            </div>
          </div>
        </Form.Item>

        <Form.Item label="右上图片地址（移动端）" name="progressImageMobileUrl">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="左下图片地址（移动端）" name="conversationImageMobileUrl">
          <Input placeholder="请输入" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>建议尺寸：384*360</div>
            </div>
          </div>
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 6 }}>
          <Button type="primary" htmlType="submit" disabled={disabled}>
            保存
          </Button>
        </Form.Item>
      </Form>
    </>
  );
}
