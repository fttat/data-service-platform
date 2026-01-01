import { Form, Input, InputNumber, Select } from 'antd'
import type { FormField } from '../api/datasource'
interface DynamicFormFieldsProps {
  fields?: FormField[]
}

const DynamicFormFields = ({ fields }: DynamicFormFieldsProps) => {
  if (!fields || fields.length === 0) {
    return null
  }

  const renderField = (field: FormField) => {
    const rules = field.required ? [{ required: true, message: `请输入${field.label}` }] : []

    switch (field.type) {
      case 'password':
        return (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            rules={rules}
            initialValue={field.defaultValue}
          >
            <Input.Password placeholder={field.placeholder} />
          </Form.Item>
        )

      case 'number':
        return (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            rules={rules}
            initialValue={field.defaultValue ? Number(field.defaultValue) : undefined}
          >
            <InputNumber style={{ width: '100%' }} placeholder={field.placeholder} />
          </Form.Item>
        )

      case 'select':
        return (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            rules={rules}
            initialValue={field.defaultValue}
          >
            <Select
              placeholder={field.placeholder}
              options={field.options?.map(opt => ({
                label: opt.label,
                value: opt.value
              }))}
            />
          </Form.Item>
        )

      case 'textarea':
        return (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            rules={rules}
            initialValue={field.defaultValue}
          >
            <Input.TextArea rows={3} placeholder={field.placeholder} />
          </Form.Item>
        )

      case 'text':
      default:
        return (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            rules={rules}
            initialValue={field.defaultValue}
          >
            <Input placeholder={field.placeholder} />
          </Form.Item>
        )
    }
  }

  return <>{fields.map(field => renderField(field))}</>
}

export default DynamicFormFields

