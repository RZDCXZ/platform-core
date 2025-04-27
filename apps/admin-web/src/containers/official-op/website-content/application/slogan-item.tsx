import { Button, Form, Input } from 'antd';
import { isEqual } from 'lodash';
import React, { useContext, useEffect } from 'react';

import { ApplicationContext } from 'src/containers/official-op/website-content/context';
import LanguageSelector from 'src/containers/official-op/website-content/language-selector';
import { langOptions } from 'src/features/website-content';

export function ApplicationSloganItem() {
  const { contents, upsertApplicationContent, selectedlang, setSelectedlang } = useContext(ApplicationContext);
  const [disabled, setDisabled] = React.useState(true);
  const [form] = Form.useForm();

  const handleChange = (_, values) => {
    const slogan = contents.find((content) => content.langCode === selectedlang)?.slogan || '';
    const showDatas = { slogan };

    setDisabled(isEqual(values, showDatas));
  };

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleFinished = (values) => {
    upsertApplicationContent({
      langCode: selectedlang,
      body: {
        slogan: values.slogan,
      },
    });
  };

  useEffect(() => {
    const slogan = contents.find((content) => content.langCode === selectedlang)?.slogan || '';

    const values = {
      slogan,
    };

    form.resetFields();
    form.setFieldsValue(values);
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">Slogan</div>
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
        <Form.Item label="Slogan" name="slogan">
          <Input placeholder="请输入 Slogan" />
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
