import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Users } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchCustomerGroupById, clearSelectedCustomerGroup, updateCustomerGroup, fetchCustomerGroups } from '../../store/slices/customerGroupSlice';
import type { CustomerGroup } from '../../types/customerGroup';
import Modal from '../../components/Modal';

const EditCustomerGroupPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>(); // ✅ Ganti id ke name
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedCustomerGroup, customerGroups, loading, error } = useAppSelector((state) => state.customerGroup);
  
  const [isSaving, setIsSaving] = useState(false);
  const [parentGroupSearchValue, setParentGroupSearchValue] = useState('');
  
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
    // Fetch customer groups for parent selection
    dispatch(fetchCustomerGroups({ limit: 1000 }));
  }, [dispatch]);

  useEffect(() => {
    if (name) { // ✅ Ganti id ke name
      dispatch(fetchCustomerGroupById(name)); // ✅ Ganti id ke name
    }
    return () => {
      dispatch(clearSelectedCustomerGroup());
    };
  }, [name, dispatch]); // ✅ Ganti id ke name

  useEffect(() => {
    if (selectedCustomerGroup) {
      form.setFieldsValue({
        name: selectedCustomerGroup.name || '',
        customer_group: selectedCustomerGroup.customer_group || '',
        parent_customer_group: selectedCustomerGroup.parent_customer_group || '',
        old_parent: selectedCustomerGroup.old_parent || '',
      });
    }
  }, [selectedCustomerGroup, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleParentGroupSearch = (value: string) => {
    setParentGroupSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchCustomerGroups({ limit: 50, customer_group: value }));
    } else if (!value) {
      dispatch(fetchCustomerGroups({ limit: 1000 }));
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<CustomerGroup> = {
        name: values.name,
        customer_group: values.customer_group,
        parent_customer_group: values.parent_customer_group || '',
        old_parent: values.old_parent || '',
      };
      
      await dispatch(updateCustomerGroup({ 
        id: name || '', // ✅ Ganti id ke name
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Customer Group Updated Successfully',
        message: `Customer Group "${values.customer_group}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Customer Group updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update customer group data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update customer group');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/customer-group/customer-group-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/customer-group/customer-group-list');
    }
  };

  if (loading && !selectedCustomerGroup) {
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
                        Edit Customer Group
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update customer group information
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
                      title={<span><Users className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="ID (Name)"
                            name="name"
                            rules={[{ required: true, message: 'Please input customer group ID!' }]}
                          >
                            <Input placeholder="Enter customer group ID" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Customer Group Name"
                            name="customer_group"
                            rules={[{ required: true, message: 'Please input customer group name!' }]}
                          >
                            <Input placeholder="Enter customer group name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Parent Customer Group"
                            name="parent_customer_group"
                          >
                            <Select 
                              placeholder="Select parent group (optional)" 
                              size="large"
                              showSearch
                              allowClear
                              optionFilterProp="children"
                              loading={loading}
                              onSearch={handleParentGroupSearch}
                              filterOption={false}
                            >
                              {customerGroups
                                .filter((group: CustomerGroup) => group.name !== selectedCustomerGroup?.name)
                                .map((group: CustomerGroup) => (
                                  <Select.Option key={group.name} value={group.customer_group}>
                                    {group.customer_group} ({group.name})
                                  </Select.Option>
                                ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Old Parent"
                            name="old_parent"
                          >
                            <Input placeholder="Enter old parent (optional)" size="large" />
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
                      Summary
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Group Name:</strong> {form.getFieldValue('customer_group') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>ID:</strong> {form.getFieldValue('name') || 'N/A'}
                      </div>
                      <div>
                        <strong>Parent Group:</strong> {form.getFieldValue('parent_customer_group') || 'None (Top Level)'}
                      </div>
                    </div>
                  </Card>

                  {/* Metadata Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedCustomerGroup?.created_at ? new Date(selectedCustomerGroup.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedCustomerGroup?.updated_at ? new Date(selectedCustomerGroup.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Hierarchy Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Current Hierarchy
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      {selectedCustomerGroup?.parent_customer_group ? (
                        <>
                          <div style={{ marginBottom: '8px' }}>
                            <strong>Parent:</strong> {selectedCustomerGroup.parent_customer_group}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--theme-text-tertiary)', padding: '8px', background: 'var(--theme-bg-tertiary)', borderRadius: '6px' }}>
                            {selectedCustomerGroup.parent_customer_group} → {selectedCustomerGroup.customer_group}
                          </div>
                        </>
                      ) : (
                        <div style={{ fontSize: '11px', color: 'var(--theme-text-tertiary)', padding: '8px', background: 'var(--theme-bg-tertiary)', borderRadius: '6px' }}>
                          This is a top-level group with no parent.
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Warning Card */}
                  {selectedCustomerGroup?.old_parent && (
                    <Card style={{ borderRadius: '12px', borderColor: 'var(--theme-warning)' }}>
                      <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-warning)', marginBottom: '8px' }}>
                        ⚠️ Previous Parent
                      </h3>
                      <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', margin: 0 }}>
                        Old Parent: <strong>{selectedCustomerGroup.old_parent}</strong>
                      </p>
                    </Card>
                  )}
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

export default EditCustomerGroupPage;