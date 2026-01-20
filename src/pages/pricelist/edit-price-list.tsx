import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, DollarSign, Tag } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Switch, Button } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { updatePriceList, fetchPriceListByName } from '../../store/slices/priceListSlice';
import type { PriceList } from '../../types/priceList';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const EditPriceListPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { name } = useParams<{ name: string }>();
  const [form] = Form.useForm();
  
  const { loading, error, selectedPriceList } = useAppSelector((state) => state.priceList);
  
  const [isSaving, setIsSaving] = useState(false);
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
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
    // Fetch price list data by name
    if (name) {
      dispatch(fetchPriceListByName(name));
    }
  }, [dispatch, name]);

  // Populate form when price list data is loaded
  useEffect(() => {
    if (selectedPriceList) {
      form.setFieldsValue({
        name: selectedPriceList.name,
        price_list: selectedPriceList.price_list,
        currency: selectedPriceList.currency,
        enabled: selectedPriceList.enabled === 1,
        buying: selectedPriceList.buying === 1,
        selling: selectedPriceList.selling === 1,
        price_not_uom_dependent: selectedPriceList.price_not_uom_dependent === 1,
        division_head: selectedPriceList.division_head,
        division_channel: selectedPriceList.division_channel,
        division_last_sub_channel: selectedPriceList.division_last_sub_channel || '',
      });
    }
  }, [selectedPriceList, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (!name) {
        message.error('Price list name is required');
        return;
      }
      
      setIsSaving(true);
      
      const payload: Partial<PriceList> = {
        name: values.name,
        enabled: values.enabled ? 1 : 0,
        price_list: values.price_list,
        currency: values.currency,
        buying: values.buying ? 1 : 0,
        selling: values.selling ? 1 : 0,
        price_not_uom_dependent: values.price_not_uom_dependent ? 1 : 0,
        division_head: values.division_head,
        division_channel: values.division_channel,
        division_last_sub_channel: values.division_last_sub_channel || '',
      };
      
      await dispatch(updatePriceList({ name, payload })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Price List Updated Successfully',
        message: `Price List "${values.price_list}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Price list updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update price list data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update price list');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/price-list/price-list-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  if (loading) {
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

  if (!selectedPriceList && !loading) {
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
            flexDirection: 'column',
            gap: '16px',
            background: 'var(--theme-bg-primary)'
          }}>
            <h2 style={{ color: 'var(--theme-text-primary)', fontSize: '24px', fontWeight: 600 }}>
              Price List Not Found
            </h2>
            <p style={{ color: 'var(--theme-text-secondary)' }}>
              The price list you're looking for doesn't exist or has been deleted.
            </p>
            <Button type="primary" onClick={handleCancel}>
              Back to Price List
            </Button>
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
                        Edit Price List
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update price list configuration and settings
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
                      {isSaving ? 'Updating...' : 'Update Price List'}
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
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name"
                            name="name"
                            rules={[{ required: true, message: 'Please input name!' }]}
                          >
                            <Input placeholder="e.g., PL-2024-001" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Price List"
                            name="price_list"
                            rules={[{ required: true, message: 'Please input price list!' }]}
                          >
                            <Input placeholder="Enter price list name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Currency" 
                            name="currency"
                            rules={[{ required: true, message: 'Please select currency!' }]}
                          >
                            <Select placeholder="Select currency" size="large">
                              <Select.Option value="IDR">IDR - Indonesian Rupiah</Select.Option>
                              <Select.Option value="USD">USD - US Dollar</Select.Option>
                              <Select.Option value="EUR">EUR - Euro</Select.Option>
                              <Select.Option value="SGD">SGD - Singapore Dollar</Select.Option>
                              <Select.Option value="MYR">MYR - Malaysian Ringgit</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Enabled" 
                            name="enabled"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Price Configuration */}
                    <Card 
                      title={<span><DollarSign className="w-5 h-5 inline mr-2" />Price Configuration</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item 
                            label="Buying" 
                            name="buying"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Selling" 
                            name="selling"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Price Not UOM Dependent" 
                            name="price_not_uom_dependent"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Division Information */}
                    <Card 
                      title={<span><Tag className="w-5 h-5 inline mr-2" />Division Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Division Head"
                            name="division_head"
                            rules={[{ required: true, message: 'Please input division head!' }]}
                          >
                            <Input placeholder="Enter division head" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Division Channel"
                            name="division_channel"
                            rules={[{ required: true, message: 'Please input division channel!' }]}
                          >
                            <Input placeholder="Enter division channel" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Division Last Sub Channel"
                            name="division_last_sub_channel"
                          >
                            <Input placeholder="Enter division last sub channel (optional)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Configuration Summary
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Price List:</strong> {form.getFieldValue('price_list') || 'Not entered'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Currency:</strong> {form.getFieldValue('currency') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Status:</strong> {form.getFieldValue('enabled') ? 'Enabled' : 'Disabled'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Buying:</strong> {form.getFieldValue('buying') ? 'Yes' : 'No'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Selling:</strong> {form.getFieldValue('selling') ? 'Yes' : 'No'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Division Head:</strong> {form.getFieldValue('division_head') || 'Not entered'}
                      </div>
                      <div>
                        <strong>Division Channel:</strong> {form.getFieldValue('division_channel') || 'Not entered'}
                      </div>
                    </div>
                  </Card>

                  {/* Details Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Name:</strong> {selectedPriceList?.name || '-'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedPriceList?.created_at ? dayjs(selectedPriceList.created_at).format('DD/MM/YYYY HH:mm') : '-'}
                      </div>
                      <div>
                        <strong>Updated:</strong> {selectedPriceList?.updated_at ? dayjs(selectedPriceList.updated_at).format('DD/MM/YYYY HH:mm') : '-'}
                      </div>
                    </div>
                  </Card>

                  {/* Required Fields Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Required Fields
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        <li>Name</li>
                        <li>Price List</li>
                        <li>Currency</li>
                        <li>Division Head</li>
                        <li>Division Channel</li>
                      </ul>
                    </div>
                  </Card>

                  {/* Configuration Guide */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Configuration Guide
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Buying:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Enable if this price list is used for purchase transactions.</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Selling:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Enable if this price list is used for sales transactions.</p>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Price Not UOM Dependent:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Enable if prices don't vary by unit of measurement.</p>
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Update price list information and configuration. All changes will be saved when you click "Update Price List".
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
          payload={modalConfig.payload}
        />
      </div>
    </ConfigProvider>
  );
};

export default EditPriceListPage;