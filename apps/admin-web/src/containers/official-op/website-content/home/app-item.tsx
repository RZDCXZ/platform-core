import { Button, Form, Input } from 'antd';
import { isEmpty, isEqual } from 'lodash';
import React, { useContext, useEffect } from 'react';

import { HomeContext } from 'src/containers/official-op/website-content/context';
import LanguageSelector from 'src/containers/official-op/website-content/language-selector';
import { langOptions } from 'src/features/website-content';

export function HomeAppItem() {
  const { contents, upsertHomeContent, selectedlang, setSelectedlang } = useContext(HomeContext);
  const [disabled, setDisabled] = React.useState(true);
  const [form] = Form.useForm();

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleChange = (_, values) => {
    const showDatas = contents.find((content) => content.langCode === selectedlang)?.app || {};

    setDisabled(isEqual(values, getFormValues(showDatas)));
  };

  const handleFinished = (values) => {
    const body = { imageWebUrls: [], imageMobileUrls: [] };
    for (let i = 0; i < 2; i++) {
      body.imageWebUrls.push(values[`webUrl_${i + 1}`] || '');
      body.imageMobileUrls.push(values[`mobileUrl_${i + 1}`] || '');
    }
    upsertHomeContent({
      langCode: selectedlang,
      body: {
        app: body,
      },
    });
  };

  const getFormValues = (values) => {
    const ret = {};
    if (!isEmpty(values.imageWebUrls)) {
      values.imageWebUrls.forEach((url, index) => {
        ret[`webUrl_${index + 1}`] = url;
      });
    }

    if (!isEmpty(values.imageMobileUrls)) {
      values.imageMobileUrls.forEach((url, index) => {
        ret[`mobileUrl_${index + 1}`] = url;
      });
    }
    return ret;
  };

  useEffect(() => {
    const values = contents.find((content) => content.langCode === selectedlang)?.app || {};

    form.resetFields();
    form.setFieldsValue(getFormValues(values));
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">app图片素材</div>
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
        <Form.Item label="左图地址（网页端）" name="webUrl_1">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="右图地址（网页端）" name="webUrl_2">
          <Input placeholder="请输入" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>左图建议尺寸：443*644；右图建议尺寸：450*664</div>
            </div>
          </div>
        </Form.Item>

        <Form.Item label="左图地址（移动端）" name="mobileUrl_1">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="右图地址（移动端）" name="mobileUrl_2">
          <Input placeholder="请输入" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>左图建议尺寸：240*350；右图建议尺寸：240*350</div>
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
