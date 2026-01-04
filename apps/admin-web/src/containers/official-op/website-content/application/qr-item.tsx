import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input } from "antd";
import { isEqual } from "lodash";
import React, { useContext, useEffect } from "react";

import { CommonUploader } from "src/components/uploader";
import { ApplicationContext } from "src/containers/official-op/website-content/context";
import LanguageSelector from "src/containers/official-op/website-content/language-selector";
import { langOptions } from "src/features/website-content";

export function ApplicationQrItem() {
  const { contents, upsertApplicationContent, selectedlang, setSelectedlang } = useContext(ApplicationContext);
  const [disabled, setDisabled] = React.useState(true);
  const [form] = Form.useForm();

  const onChange = (value) => {
    setSelectedlang(value);
    setDisabled(true);
  };

  const handleChange = (_, values) => {
    const showDatas = contents.find((content) => content.langCode === selectedlang)?.qr || {};
    setDisabled(isEqual(values, showDatas));
  };

  const handleFinished = (values) => {
    upsertApplicationContent({
      langCode: selectedlang,
      body: {
        qr: values,
      },
    });
  };

  useEffect(() => {
    const values = contents.find((content) => content.langCode === selectedlang)?.qr || {};

    form.resetFields();
    form.setFieldsValue(values);
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">扫描二维码</div>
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
        <Form.Item label="图片" name="download">
          <CommonUploader dir={uploadPaths.officialWebsite.application.download} maxFiles={1} />
        </Form.Item>
        <Form.Item label="图片地址" name="downloadUrl">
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
