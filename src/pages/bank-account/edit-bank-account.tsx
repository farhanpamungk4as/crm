import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Building2, CreditCard, Settings } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Switch, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchBankAccountByName, clearSelectedBankAccount, updateBankAccount } from '../../store/slices/bankAccountSlice';
import type { BankAccount } from '../../types/bankAccount';
import Modal from '../../components/Modal';

const { TextArea } = Input;

const EditBankAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedBankAccount, loading, error } = useAppSelector((state) => state.bankAccount);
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
      const url = encodeURIComponent(name);
       console.log('Bank Account Name:', url);
      dispatch(fetchBankAccountByName(url));
    }
    return () => {
      dispatch(clearSelectedBankAccount());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedBankAccount) {
      form.setFieldsValue({
        name: selectedBankAccount.name || '',
        account_name: selectedBankAccount.account_name || '',
        bank_code: selectedBankAccount.bank_code || '',
        branch_code: selectedBankAccount.branch_code || '',
        account_number: selectedBankAccount.account_number || '',
        company: selectedBankAccount.company || '',
        is_company_account: selectedBankAccount.is_company_account || false,
        is_default_account: selectedBankAccount.is_default_account || false,
        description: selectedBankAccount.description || '',
      });
    }
  }, [selectedBankAccount, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<BankAccount> = {
        account_name: values.account_name,
        bank_code: values.bank_code || '',
        branch_code: values.branch_code,
        account_number: values.account_number || '',
        company: values.company,
        is_company_account: values.is_company_account ? true : false,
        is_default_account: values.is_default_account ? true : false,
        description: values.description || '',
      };
      
      await dispatch(updateBankAccount({ 
        name: selectedBankAccount?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Bank Account Updated Successfully',
        message: `Bank account "${values.account_name}" has been updated successfully.`,
      });
      
      message.success('Bank account updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update bank account.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update bank account');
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

  if (loading && !selectedBankAccount) {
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
                        Edit Bank Account
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update bank account information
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
                      title={<span><CreditCard className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="System Name"
                            name="name"
                            rules={[{ required: true, message: 'Please input system name!' }]}
                          >
                            <Input placeholder="Enter system name" size="large" disabled />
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
                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Account Status
                    </h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {selectedBankAccount?.is_company_account && (
                        <Tag color="blue" style={{ padding: '4px 12px', fontSize: '13px' }}>
                          Company Account
                        </Tag>
                      )}
                      {selectedBankAccount?.is_default_account && (
                        <Tag color="green" style={{ padding: '4px 12px', fontSize: '13px' }}>
                          Default Account
                        </Tag>
                      )}
                      {!selectedBankAccount?.is_company_account && !selectedBankAccount?.is_default_account && (
                        <Tag style={{ padding: '4px 12px', fontSize: '13px' }}>
                          Standard Account
                        </Tag>
                      )}
                    </div>
                  </Card>

                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Account Name</span>}
                      value={selectedBankAccount?.account_name || 'N/A'} 
                      prefix={<CreditCard className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '14px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Company</span>}
                      value={selectedBankAccount?.company || 'N/A'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '14px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Branch Code</span>}
                      value={selectedBankAccount?.branch_code || 'N/A'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '14px' }}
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
                        <strong>Created:</strong> {selectedBankAccount?.created_at ? new Date(selectedBankAccount.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created By:</strong> {selectedBankAccount?.created_by || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedBankAccount?.updated_at ? new Date(selectedBankAccount.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Updated By:</strong> {selectedBankAccount?.updated_by || 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      System name cannot be changed after creation. Other fields can be updated as needed.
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

export default EditBankAccountPage;