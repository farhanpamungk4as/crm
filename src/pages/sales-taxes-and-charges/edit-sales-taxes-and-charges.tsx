import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, DollarSign, Building2, FileText } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Switch, ConfigProvider, theme, InputNumber } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchSalesTaxesAndChargesByName, clearSelectedSalesTaxesAndCharges, updateSalesTaxesAndCharges } from '../../store/slices/salesTaxesAndChargesSlice';
import type { SalesTaxesAndCharges } from '../../types/salesTaxesAndCharges';
import Modal from '../../components/Modal';

const EditSalesTaxesAndChargesPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedSalesTaxesAndCharges, loading, error } = useAppSelector((state) => state.salesTaxesAndCharges);
  const [isSaving, setIsSaving] = useState(false);
  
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
    if (name) {
        console.log('Fetching sales taxes and charges for name:', name);
      dispatch(fetchSalesTaxesAndChargesByName(encodeURIComponent(name)));
    }
    return () => {
      dispatch(clearSelectedSalesTaxesAndCharges());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedSalesTaxesAndCharges) {
      form.setFieldsValue({
        name: selectedSalesTaxesAndCharges.name || '',
        title: selectedSalesTaxesAndCharges.title || '',
        company: selectedSalesTaxesAndCharges.company || '',
        company_abbreviation: selectedSalesTaxesAndCharges.company_abbreviation || '',
        rate: selectedSalesTaxesAndCharges.rate || 0,
        default: selectedSalesTaxesAndCharges.default || 0,
        disable: selectedSalesTaxesAndCharges.disable || 0,
      });
    }
  }, [selectedSalesTaxesAndCharges, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<SalesTaxesAndCharges> = {
        name: values.name,
        title: values.title,
        company: values.company,
        company_abbreviation: values.company_abbreviation,
        rate: values.rate,
        default: values.default ? 1 : 0,
        disable: values.disable ? 1 : 0,
        updated_at: new Date().toISOString(),
      };
      
      await dispatch(updateSalesTaxesAndCharges({ 
        name: selectedSalesTaxesAndCharges?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Sales Taxes and Charges Updated Successfully',
        message: `Sales Taxes and Charges "${values.title}" has been updated successfully.`,
      });
      
      message.success('Sales taxes and charges updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update sales taxes and charges data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update sales taxes and charges');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  if (loading && !selectedSalesTaxesAndCharges) {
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
                        Edit Sales Taxes and Charges
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update sales taxes and charges information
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
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name (System ID)"
                            name="name"
                            rules={[{ required: true, message: 'Please input name!' }]}
                          >
                            <Input placeholder="Enter system name" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Title" 
                            name="title"
                            rules={[{ required: true, message: 'Please input title!' }]}
                          >
                            <Input placeholder="Enter title" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Company Information */}
                    <Card 
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />Company Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Company"
                            name="company"
                            rules={[{ required: true, message: 'Please input company!' }]}
                          >
                            <Input placeholder="Enter company name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Company Abbreviation" 
                            name="company_abbreviation"
                            rules={[{ required: true, message: 'Please input company abbreviation!' }]}
                          >
                            <Input placeholder="Enter company abbreviation" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Tax Configuration */}
                    <Card 
                      title={<span><DollarSign className="w-5 h-5 inline mr-2" />Tax Configuration</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Tax Rate (%)"
                            name="rate"
                            rules={[{ required: true, message: 'Please input tax rate!' }]}
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              max={100}
                              step={0.01}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Set as Default"
                            name="default"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ default: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Disable"
                            name="disable"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ disable: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Status
                    </h3>
                    <Tag 
                      color={selectedSalesTaxesAndCharges?.disable === 0 ? 'success' : 'error'}
                      style={{ 
                        width: '100%', 
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      {selectedSalesTaxesAndCharges?.disable === 0 ? '● Active' : '● Disabled'}
                    </Tag>
                    {selectedSalesTaxesAndCharges?.default === 1 && (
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
                        ★ Default
                      </Tag>
                    )}
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', marginTop: '12px' }}>
                      {selectedSalesTaxesAndCharges?.disable === 0 
                        ? 'This tax template is currently active' 
                        : 'This tax template is currently disabled'}
                    </p>
                  </Card>

                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Tax Information
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Tax Rate</span>}
                      value={selectedSalesTaxesAndCharges?.rate || 0}
                      suffix="%"
                      prefix={<DollarSign className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '20px', fontWeight: 600 }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Company</span>}
                      value={selectedSalesTaxesAndCharges?.company || 'N/A'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Abbreviation</span>}
                      value={selectedSalesTaxesAndCharges?.company_abbreviation || 'N/A'}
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
                        <strong>Created:</strong> {selectedSalesTaxesAndCharges?.created_at ? new Date(selectedSalesTaxesAndCharges.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedSalesTaxesAndCharges?.updated_at ? new Date(selectedSalesTaxesAndCharges.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fields marked with * are required. The tax rate should be entered as a percentage value.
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
      </div>
    </ConfigProvider>
  );
};

export default EditSalesTaxesAndChargesPage;