import { Button, Form, Input } from "antd";
import { isEqual } from "lodash";
import React, { useContext, useEffect } from "react";

import { ShopContext } from "src/containers/official-op/website-content/context";
import LanguageSelector from "src/containers/official-op/website-content/language-selector";
import { langOptions } from "src/features/website-content";

const { TextArea } = Input;

export function ShopItem() {
  const { contents, upsertShop, selectedlang, setSelectedlang } = useContext(ShopContext);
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
    upsertShop({
      langCode: selectedlang,
      body: {
        ...values,
      },
    });
  };

  useEffect(() => {
    const values = contents.find((content) => content.langCode === selectedlang) || {};
    const { officialQr, officialUrl, tikTokCommand, tikTokQr, tmallQr, tmallUrl } = values;
    form.resetFields();
    form.setFieldsValue({ officialQr, officialUrl, tikTokCommand, tikTokQr, tmallQr, tmallUrl });
  }, [selectedlang]);

  return (
    <>
      <div className="content-top">
        <div className="content-top-title">shop链接</div>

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
        <Form.Item label="天猫二维码" name="tmallQr">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>建议尺寸：184*200</div>
            </div>
          </div>
        </Form.Item>
        <Form.Item label="天猫移动端链接" name="tmallUrl">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item label="抖音二维码" name="tikTokQr">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>建议尺寸：184*200</div>
            </div>
          </div>
        </Form.Item>
        <Form.Item label="抖音移动端口令" name="tikTokCommand">
          <TextArea placeholder="请输入" style={{ height: 96 }} />
        </Form.Item>
        <Form.Item label="Haivivi官方二维码" name="officialQr">
          <Input placeholder="请输入" />
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 6 }}>
          <div className="content-text-container">
            <div className="content-text">说明：</div>
            <div className="content-text">
              <div>建议按照说明的尺寸上传，以保证展示效果。</div>
              <div>建议尺寸：184*200</div>
            </div>
          </div>
        </Form.Item>
        <Form.Item label="Haivivi官方移动端链接" name="officialUrl">
          <Input placeholder="请输入" />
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
