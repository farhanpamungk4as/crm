import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, User, MapPin, Settings, DollarSign, Building2 } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Switch, Select, ConfigProvider, theme, Table, Space, Button, Popconfirm, InputNumber } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchCustomerByName, clearSelectedCustomer, updateCustomer } from '../../store/slices/customerSlice';
import type { CustomerRequest, CustomerDivision } from '../../types/customer';
import Modal from '../../components/Modal';
import FormModal from '../../components/FormModal';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import type { Division } from '../../types/division';

const { TextArea } = Input;

const EditCustomerPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedCustomer, loading, error } = useAppSelector((state) => state.customer);
  const { divisions, loading: divisionLoading } = useAppSelector((state) => state.division);
  const [isSaving, setIsSaving] = useState(false);
  const [customerDivisions, setCustomerDivisions] = useState<CustomerDivision[]>([]);
  const [isEditingDivision, setIsEditingDivision] = useState(false);
  const [editingDivisionIndex, setEditingDivisionIndex] = useState<number | null>(null);
  const [divisionForm] = Form.useForm();
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
  });

  // Detect dark mode
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    dispatch(fetchDivisions());
  }, [dispatch]);

  useEffect(() => {
    if (name) {
      dispatch(fetchCustomerByName(name));
    }
    return () => {
      dispatch(clearSelectedCustomer());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedCustomer) {
      form.setFieldsValue({
        name: selectedCustomer.name || '',
        customer: selectedCustomer.customer || '',
        customer_type: selectedCustomer.customer_type || '',
        customer_main_channel: selectedCustomer.customer_main_channel || '',
        customer_group_ref: selectedCustomer.customer_group_ref || '',
        territory_ref: selectedCustomer.territory_ref || '',
        address_name: selectedCustomer.address_name || '',
        address_ref: selectedCustomer.address_ref || '',
        nik: selectedCustomer.nik || '',
        npwp: selectedCustomer.npwp || '',
        npwp_name: selectedCustomer.npwp_name || '',
        npwp_address: selectedCustomer.npwp_address || '',
        store_owner: selectedCustomer.store_owner || '',
        default_payment_terms_template: selectedCustomer.default_payment_terms_template || '',
        branch_code: selectedCustomer.branch_code || '',
        allow_payment_to_collector: selectedCustomer.allow_payment_to_collector || 0,
        customer_pkp: selectedCustomer.customer_pkp || 0,
        allow_return_on_customer: selectedCustomer.allow_return_on_customer || 0,
        need_invoice_exchange: selectedCustomer.need_invoice_exchange || 0,
        is_frozen: selectedCustomer.is_frozen || 0,
        disabled: selectedCustomer.disabled || 0,
        allow_order_without_pjp: selectedCustomer.allow_order_without_pjp || 0,
        is_blocked: selectedCustomer.is_blocked || 0,
        is_pending_goods_receipt: selectedCustomer.is_pending_goods_receipt || 0,
        customer_service_level: selectedCustomer.customer_service_level === 1,
      });

      // Load customer divisions if exists
      if (selectedCustomer.divisions && Array.isArray(selectedCustomer.divisions)) {
        setCustomerDivisions(selectedCustomer.divisions.map((div: any) => ({
          division_ref: div.division_ref || '',
          division_channel_ref: div.division_channel_ref || '',
          segment_ref: div.segment_ref || '',
          price_list_ref: div.price_list_ref || '',
          sales_person_ref: div.sales_person_ref || '',
          sequence: div.sequence ?? 0,
          is_monday: div.is_monday ?? false,
          is_tuesday: div.is_tuesday ?? false,
          is_wednesday: div.is_wednesday ?? false,
          is_thursday: div.is_thursday ?? false,
          is_friday: div.is_friday ?? false,
          is_saturday: div.is_saturday ?? false,
          is_sunday: div.is_sunday ?? false,
        })));
      }
    }
  }, [selectedCustomer, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<CustomerRequest> = {
        name: values.name,
        customer: values.customer,
        customer_type: values.customer_type,
        customer_main_channel: values.customer_main_channel,
        customer_group_ref: values.customer_group_ref,
        territory_ref: values.territory_ref,
        address_name: values.address_name,
        address_ref: values.address_ref,
        nik: values.nik,
        npwp: values.npwp,
        npwp_name: values.npwp_name,
        npwp_address: values.npwp_address,
        store_owner: values.store_owner,
        default_payment_terms_template: values.default_payment_terms_template,
        branch_code: values.branch_code,
        allow_payment_to_collector: values.allow_payment_to_collector ? 1 : 0,
        customer_pkp: values.customer_pkp ? 1 : 0,
        allow_return_on_customer: values.allow_return_on_customer ? 1 : 0,
        need_invoice_exchange: values.need_invoice_exchange ? 1 : 0,
        is_frozen: values.is_frozen ? 1 : 0,
        disabled: values.disabled ? 1 : 0,
        allow_order_without_pjp: values.allow_order_without_pjp ? 1 : 0,
        is_blocked: values.is_blocked ? 1 : 0,
        is_pending_goods_receipt: values.is_pending_goods_receipt ? 1 : 0,
        customer_divisions: customerDivisions,
         customer_service_level: values.customer_service_level ? 1 : 0,
      };
      
      await dispatch(updateCustomer({ 
        name: selectedCustomer?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Customer Updated Successfully',
        message: `Customer "${values.customer || values.name}" has been updated successfully.`,
      });
      
      message.success('Customer updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update customer data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update customer');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/customer/customer-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
     window.location.reload();

    }
  };

  const handleAddDivision = () => {
    divisionForm.resetFields();
    divisionForm.setFieldsValue({
      sequence: customerDivisions.length + 1,
      is_monday: false,
      is_tuesday: false,
      is_wednesday: false,
      is_thursday: false,
      is_friday: false,
      is_saturday: false,
      is_sunday: false,
    });
    setEditingDivisionIndex(null);
    setIsEditingDivision(true);
  };

  const handleEditDivision = (index: number) => {
    const division = customerDivisions[index];
    divisionForm.setFieldsValue(division);
    setEditingDivisionIndex(index);
    setIsEditingDivision(true);
  };

  const handleDeleteDivision = (index: number) => {
    const newDivisions = customerDivisions.filter((_, i) => i !== index);
    setCustomerDivisions(newDivisions);
    message.success('Division deleted successfully');
  };

  const handleSaveDivision = async () => {
    try {
      const values = await divisionForm.validateFields();
      
      if (editingDivisionIndex !== null) {
        const newDivisions = [...customerDivisions];
        newDivisions[editingDivisionIndex] = values;
        setCustomerDivisions(newDivisions);
        message.success('Division updated successfully');
      } else {
        setCustomerDivisions([...customerDivisions, values]);
        message.success('Division added successfully');
      }
      
      setIsEditingDivision(false);
      divisionForm.resetFields();
      setEditingDivisionIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleCancelDivision = () => {
    setIsEditingDivision(false);
    divisionForm.resetFields();
    setEditingDivisionIndex(null);
  };

  const divisionColumns = [
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division_ref',
    },
    {
      title: 'Channel',
      dataIndex: 'division_channel_ref',
      key: 'division_channel_ref',
    },
    {
      title: 'Segment',
      dataIndex: 'segment_ref',
      key: 'segment_ref',
    },
    {
      title: 'Price List',
      dataIndex: 'price_list_ref',
      key: 'price_list_ref',
    },
    {
      title: 'Sales Person',
      dataIndex: 'sales_person_ref',
      key: 'sales_person_ref',
    },
    {
      title: 'Sequence',
      dataIndex: 'sequence',
      key: 'sequence',
      render: (value: number) => value || '-',
    },
    {
      title: 'Visit Days',
      key: 'visit_days',
      render: (_: any, record: CustomerDivision) => {
        const days = [];
        if (record.is_monday) days.push('Mon');
        if (record.is_tuesday) days.push('Tue');
        if (record.is_wednesday) days.push('Wed');
        if (record.is_thursday) days.push('Thu');
        if (record.is_friday) days.push('Fri');
        if (record.is_saturday) days.push('Sat');
        if (record.is_sunday) days.push('Sun');
        return days.length > 0 ? days.join(', ') : 'No days selected';
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleEditDivision(index)}
            size="small"
          />
          <Popconfirm
            title="Delete division"
            description="Are you sure to delete this division?"
            onConfirm={() => handleDeleteDivision(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading && !selectedCustomer) {
    return (
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />
        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'var(--theme-bg-primary)'
          }}>
            <Spin size="large" />
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark ? {
          colorPrimary: '#3fb950',
          colorBgContainer: '#161b22',
          colorBgElevated: '#161b22',
          colorBorder: '#30363d',
          colorText: '#e6edf3',
          colorTextSecondary: '#8b949e',
          colorTextTertiary: '#6e7681',
          colorBgLayout: '#0d1117',
        } : undefined,
      }}
    >
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />

        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />

          <div style={{ flex: 1, background: 'var(--theme-bg-primary)' }}>
            {/* Header */}
            <div className="theme-bg-secondary border-b theme-border sticky top-0 z-10">
              <div style={{ padding: '16px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      onClick={handleCancel}
                      className="p-2 theme-hover rounded-lg theme-text-secondary hover:theme-text-primary"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h1 style={{ 
                        fontSize: '24px', 
                        fontWeight: 600,
                        color: 'var(--theme-text-primary)',
                        marginBottom: '4px'
                      }}>
                        Edit Customer
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update customer information and settings
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={handleCancel}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        color: 'var(--theme-text-secondary)',
                        border: '1px solid var(--theme-border-primary)',
                        background: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                      className="theme-hover"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        background: 'var(--theme-emerald-500)',
                        color: 'white',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        opacity: isSaving ? 0.5 : 1
                      }}
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><User className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Customer Name (System ID)"
                            name="name"
                            rules={[{ required: true, message: 'Please input customer name!' }]}
                          >
                            <Input placeholder="Enter system name" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Customer Display Name" 
                            name="customer"
                            rules={[{ required: true, message: 'Please input customer display name!' }]}
                          >
                            <Input placeholder="Enter customer name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Customer Type"
                            name="customer_type"
                            rules={[{ required: true, message: 'Please select customer type!' }]}
                          >
                            <Select placeholder="Select customer type" size="large">
                              <Select.Option value="Company">Company</Select.Option>
                              <Select.Option value="Individual">Individual</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Main Channel" 
                            name="customer_main_channel"
                            rules={[{ required: true, message: 'Please input main channel!' }]}
                          >
                            <Input placeholder="Enter main channel" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Customer Group" 
                            name="customer_group_ref"
                            rules={[{ required: true, message: 'Please input customer group!' }]}
                          >
                            <Input placeholder="Enter customer group" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Territory" 
                            name="territory_ref"
                            rules={[{ required: true, message: 'Please input territory!' }]}
                          >
                            <Input placeholder="Enter territory" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Store Owner" 
                            name="store_owner"
                          >
                            <Input placeholder="Enter store owner name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Branch Code" 
                            name="branch_code"
                          >
                            <Input placeholder="Enter branch code" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Address & Identity */}
                    <Card 
                      title={<span><MapPin className="w-5 h-5 inline mr-2" />Address & Identity</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Address Name"
                            name="address_name"
                            rules={[{ required: true, message: 'Please input address name!' }]}
                          >
                            <Input placeholder="Enter address name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Address Reference" 
                            name="address_ref"
                          >
                            <Input placeholder="Enter address reference" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="NIK" 
                            name="nik"
                          >
                            <Input placeholder="Enter NIK" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="NPWP" 
                            name="npwp"
                          >
                            <Input placeholder="Enter NPWP" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="NPWP Name" 
                            name="npwp_name"
                          >
                            <Input placeholder="Enter NPWP name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Customer PKP"
                            name="customer_pkp"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ customer_pkp: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item 
                            label="NPWP Address" 
                            name="npwp_address"
                          >
                            <TextArea rows={3} placeholder="Enter NPWP address" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Payment Settings */}
                    <Card 
                      title={<span><DollarSign className="w-5 h-5 inline mr-2" />Payment Settings</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Payment Terms Template" 
                            name="default_payment_terms_template"
                          >
                            <Input placeholder="Enter payment terms" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Allow Payment to Collector"
                            name="allow_payment_to_collector"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ allow_payment_to_collector: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Need Invoice Exchange"
                            name="need_invoice_exchange"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ need_invoice_exchange: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Allow Return"
                            name="allow_return_on_customer"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ allow_return_on_customer: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Allow Order Without PJP"
                            name="allow_order_without_pjp"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ allow_order_without_pjp: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Customer Status */}
                    <Card 
                      title={<span><Settings className="w-5 h-5 inline mr-2" />Customer Status</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Is Frozen"
                            name="is_frozen"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ is_frozen: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Is Blocked"
                            name="is_blocked"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ is_blocked: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Disabled"
                            name="disabled"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ disabled: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Pending Goods Receipt"
                            name="is_pending_goods_receipt"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ is_pending_goods_receipt: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                           <Col span={12}>
                          <Form.Item
                                                   label="Customer Service Level"
                                                   name="customer_service_level"
                                                   valuePropName="checked"
                                                   getValueFromEvent={(checked) => (checked ? 1 : 0)}
                                                 >
                                                   <Switch
                                                     checkedChildren="Yes"
                                                     unCheckedChildren="No"
                                                   />
                                                 </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Customer Division Section */}
                  <Card 
                    title={<span><Building2 className="w-5 h-5 inline mr-2" />Customer Divisions</span>}
                    style={{ borderRadius: '12px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={handleAddDivision}
                      >
                        Add Division
                      </Button>
                    }
                  >
                    <Table 
                      columns={divisionColumns} 
                      dataSource={customerDivisions}
                      rowKey={(_, index) => index?.toString() || '0'}
                      pagination={false}
                      locale={{ emptyText: 'No divisions added yet. Click "Add Division" to create one.' }}
                      scroll={{ x: 'max-content' }}
                    />
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Customer Status
                    </h3>
                    <Tag 
                      color={selectedCustomer?.disabled === 0 ? 'success' : 'error'}
                      style={{ 
                        width: '100%', 
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      {selectedCustomer?.disabled === 0 ? '● Active' : '● Inactive'}
                    </Tag>
                    {selectedCustomer?.is_blocked === 1 && (
                      <Tag 
                        color="warning"
                        style={{ 
                          width: '100%', 
                          padding: '8px 12px',
                          fontSize: '14px',
                          fontWeight: 600,
                          textAlign: 'center',
                          marginTop: '8px'
                        }}
                      >
                        ⚠ Blocked
                      </Tag>
                    )}
                    {selectedCustomer?.is_frozen === 1 && (
                      <Tag 
                        color="blue"
                        style={{ 
                          width: '100%', 
                          padding: '8px 12px',
                          fontSize: '14px',
                          fontWeight: 600,
                          textAlign: 'center',
                          marginTop: '8px'
                        }}
                      >
                        ❄ Frozen
                      </Tag>
                    )}
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', marginTop: '12px' }}>
                      {selectedCustomer?.disabled === 0 ? 'Customer is operational' : 'Customer is currently inactive'}
                    </p>
                  </Card>

                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Customer Type</span>}
                      value={selectedCustomer?.customer_type || 'N/A'} 
                      prefix={<User className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Territory</span>}
                      value={selectedCustomer?.territory_ref || 'N/A'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Customer Group</span>}
                      value={selectedCustomer?.customer_group_ref || 'N/A'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Divisions</span>}
                      value={customerDivisions.length}
                      prefix={<Building2 className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Metadata Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedCustomer?.created_at ? new Date(selectedCustomer.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedCustomer?.updated_at ? new Date(selectedCustomer.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fields marked with * are required. Make sure customer information is accurate before saving.
                    </p>
                    <button style={{
                      fontSize: '14px',
                      color: 'var(--theme-emerald-500)',
                      fontWeight: 500,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0
                    }}>
                      View Documentation →
                    </button>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>

        {/* Success/Error Modal */}
        <Modal
          isOpen={modalConfig.isOpen}
          onClose={handleModalClose}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText="OK"
          error={modalConfig.error}
        />

        {/* Division Form Modal */}
        <FormModal     
          isOpen={isEditingDivision}
          onClose={handleCancelDivision}
          onSave={handleSaveDivision}
          title={editingDivisionIndex !== null ? 'Edit Division' : 'Add Division'}
          saveButtonText={editingDivisionIndex !== null ? 'Update Division' : 'Add Division'}
          width={800}
          loading={false}
          isDark={isDark}
        >
          <Form form={divisionForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Division"
                  name="division_ref"
                  rules={[{ required: true, message: 'Please select a division!' }]}
                >
                  <Select
                    placeholder="Select division"
                    loading={divisionLoading}
                    showSearch
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                      (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {divisions.map((div: Division) => (
                      <Select.Option key={div.name} value={div.name}>
                        {div.division_name || div.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Division Channel"
                  name="division_channel_ref"
                  rules={[{ required: true, message: 'Please input division channel!' }]}
                >
                  <Input placeholder="Enter division channel" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Segment"
                  name="segment_ref"
                  rules={[{ required: true, message: 'Please input segment!' }]}
                >
                  <Input placeholder="Enter segment" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Price List"
                  name="price_list_ref"
                  rules={[{ required: true, message: 'Please input price list!' }]}
                >
                  <Input placeholder="Enter price list" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Sales Person"
                  name="sales_person_ref"
                  rules={[{ required: true, message: 'Please input sales person!' }]}
                >
                  <Input placeholder="Enter sales person" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Sequence"
                  name="sequence"
                  rules={[{ required: true, message: 'Please input sequence!' }]}
                >
                  <InputNumber 
                    placeholder="0" 
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Card title="Visit Days" size="small" style={{ marginTop: '16px' }}>
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <Form.Item
                    label="Monday"
                    name="is_monday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="Tuesday"
                    name="is_tuesday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="Wednesday"
                    name="is_wednesday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <Form.Item
                    label="Thursday"
                    name="is_thursday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="Friday"
                    name="is_friday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    label="Saturday"
                    name="is_saturday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <Form.Item
                    label="Sunday"
                    name="is_sunday"
                    valuePropName="checked"
                  >
                    <Switch checkedChildren="Yes" unCheckedChildren="No" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Form>
        </FormModal>
      </div>
    </ConfigProvider>
  );
};

export default EditCustomerPage;