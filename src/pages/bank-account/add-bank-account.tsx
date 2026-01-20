import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Building2, CreditCard, Settings } from 'lucide-react';
import { message, Form, Input, Row, Col, Card, Switch, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store/hook';
import { createBankAccount } from '../../store/slices/bankAccountSlice';
import type { BankAccountRequest } from '../../types/bankAccount';
import Modal from '../../components/Modal';

const { TextArea } = Input;

const AddBankAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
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

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<BankAccountRequest> = {
        name: values.name,
        account_name: values.account_name,
        bank_code: values.bank_code || '',
        branch_code: values.branch_code,
        account_number: values.account_number || '',
        company: values.company,
        is_company_account: values.is_company_account ? true : false,
        is_default_account: values.is_default_account ? true : false,
        description: values.description || '',
      };
      
      await dispatch(createBankAccount(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Bank Account Created Successfully',
        message: `Bank account "${values.account_name}" has been created successfully.`,
      });
      
      message.success('Bank account created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create bank account.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create bank account');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/bank-account/bank-account-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark ? {
          colorPrimary: '#10b981',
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
                        Add New Bank Account
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new bank account with detailed information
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
                      {isSaving ? 'Creating...' : 'Create Account'}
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
                  <Form 
                    form={form} 
                    layout="vertical"
                    initialValues={{
                      is_company_account: false,
                      is_default_account: false,
                    }}
                  >
                    {/* Basic Information */}
                    <Card 
                      title={<span><CreditCard className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="System Name"
                            name="name"
                            rules={[
                              { required: true, message: 'Please input system name!' },
                              { 
                                pattern: /^[a-zA-Z0-9\s_#-]+$/, 
                                message: 'Only alphanumeric, space, #, underscore and dash allowed' 
                              }
                            ]}
                            extra="Unique identifier (e.g., CRC - BCA #2586697789)"
                          >
                            <Input placeholder="Enter system name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Account Name"
                            name="account_name"
                            rules={[{ required: true, message: 'Please input account name!' }]}
                          >
                            <Input placeholder="Enter account name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Bank Code" 
                            name="bank_code"
                          >
                            <Input placeholder="Enter bank code (optional)" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Branch Code" 
                            name="branch_code"
                            rules={[{ required: true, message: 'Please input branch code!' }]}
                          >
                            <Input placeholder="e.g., CIRACAS" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Account Number" 
                            name="account_number"
                          >
                            <Input placeholder="Enter account number (optional)" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Company"
                            name="company"
                            rules={[{ required: true, message: 'Please input company name!' }]}
                          >
                            <Input placeholder="e.g., Unirama Duta Niaga" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Settings */}
                    <Card 
                      title={<span><Settings className="w-5 h-5 inline mr-2" />Account Settings</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Company Account"
                            name="is_company_account"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                          <p style={{ fontSize: '12px', color: 'var(--theme-text-tertiary)', marginTop: '-12px' }}>
                            This account belongs to the company
                          </p>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Default Account"
                            name="is_default_account"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                          <p style={{ fontSize: '12px', color: 'var(--theme-text-tertiary)', marginTop: '-12px' }}>
                            Use as default account for transactions
                          </p>
                        </Col>
                      </Row>
                    </Card>

                    {/* Additional Information */}
                    <Card 
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />Additional Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Description"
                            name="description"
                          >
                            <TextArea 
                              placeholder="Enter account description (optional)" 
                              size="large"
                              rows={4}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Quick Guide Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Quick Guide
                    </h3>
                    <div style={{ fontSize: '13px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>1. Basic Info</strong>
                        <p style={{ margin: '4px 0' }}>Fill in account name and branch details</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>2. Company</strong>
                        <p style={{ margin: '4px 0' }}>Specify the company that owns this account</p>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>3. Settings</strong>
                        <p style={{ margin: '4px 0' }}>Configure account type and defaults</p>
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Bank accounts are used to track financial transactions and company banking information.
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

export default AddBankAccountPage;