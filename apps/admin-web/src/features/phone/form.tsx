import { Input, Space } from "antd";

export interface PhoneNumber {
  dialingPrefix?: string;
  phone?: string;
}

export type PhoneNumberInputProps = {
  value?: PhoneNumber;
  onChange?: (value: PhoneNumber) => void;
  placeholder?: [string, string];
};

export function PhoneNumberInput(prop: PhoneNumberInputProps) {
  const { value, onChange: handleChange, placeholder } = prop;
  return (
    <Space.Compact style={{ width: "100%" }}>
      <Input
        placeholder={placeholder[0]}
        autoComplete="off"
        style={{ width: "25%" }}
        value={value.dialingPrefix}
        onChange={(v) => {
          let changed = { ...value, dialingPrefix: v.currentTarget.value };
          handleChange(changed);
        }}
      />
      <Input
        placeholder={placeholder[1]}
        autoComplete="off"
        value={value.phone}
        onChange={(v) => {
          let changed = { ...value, phone: v.currentTarget.value };
          handleChange(changed);
        }}
      />
    </Space.Compact>
  );
}
