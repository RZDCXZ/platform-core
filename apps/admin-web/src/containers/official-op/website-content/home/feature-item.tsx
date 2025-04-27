import { Button, Form, Input } from 'antd';
import { isEmpty, isEqual } from 'lodash';
import React, { useContext, useEffect } from 'react';

import { HomeContext } from 'src/containers/official-op/website-content/context';
import LanguageSelector from 'src/containers/official-op/website-content/language-selector';
import { langOptions } from 'src/features/website-content';

const renderImage = ({ width, height, title, content, style = {} }) => (
  <div className="content-image" style={{ width, height, ...style }}>
    <div>{title}</div>
    <div>{content}</div>
  </div>
);

export function HomeFeatureItem() {
  const { contents, upsertHomeContent, selectedlang, setSelectedlang } = useContext(HomeContext);
  const [disabled, setDisabled] = React.useState(true);
  const [form] = Form.useForm();

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleChange = (_, values) => {
    const showDatas = contents.find((content) => content.langCode === selectedlang)?.feature || {};

    setDisabled(isEqual(values, getFormValues(showDatas)));
  };

  const handleFinished = (values) => {
    const body = { imageWebUrls: [], imageMobileUrls: [] };
    for (let i = 0; i < 4; i++) {
      body.imageWebUrls.push(values[`webUrl_${i + 1}`] || '');
      body.imageMobileUrls.push(values[`mobileUrl_${i + 1}`] || '');
    }
    upsertHomeContent({
      langCode: selectedlang,
      body: {
        feature: body,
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
    const values = contents.find((content) => content.langCode === selectedlang)?.feature || {};

    form.resetFields();
    form.setFieldsValue(getFormValues(values));
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">使用场景素材</div>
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
        <Form.Item label="图片地址1（网页端）" name="webUrl_1">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="图片地址2（网页端）" name="webUrl_2">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="图片地址3（网页端）" name="webUrl_3">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="图片地址4（网页端）" name="webUrl_4">
          <Input placeholder="请输入" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div>
              <div className="content-text">
                <div>建议按照说明的尺寸上传，以保证展示效果。</div>
                <div>4个图片的位置及大小分别为：</div>
              </div>
              <div className="content-detail">
                {renderImage({
                  width: 70,
                  height: 70,
                  title: '图片1',
                  content: '388*388',
                  style: { alignSelf: 'flex-end' },
                })}
                {renderImage({ width: 78, height: 157, title: '图片2', content: '388*650' })}
                {renderImage({ width: 78, height: 157, title: '图片3', content: '388*650' })}
                {renderImage({ width: 70, height: 70, title: '图片4', content: '388*388' })}
              </div>
            </div>
          </div>
        </Form.Item>

        <Form.Item label="图片地址1（移动端）" name="mobileUrl_1">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="图片地址2（移动端）" name="mobileUrl_2">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="图片地址3（移动端）" name="mobileUrl_3">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="图片地址4（移动端）" name="mobileUrl_4">
          <Input placeholder="请输入" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>4个图片的位置及大小分别为：</div>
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
