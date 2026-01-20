import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Box} from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchItemUomByName, clearSelectedItemUom, updateItemUom } from '../../store/slices/uomSlice';
import type { ItemUom } from '../../types/uom';
import Modal from '../../components/Modal';

const { TextArea } = Input;

const EditItemUomPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedItemUom, loading, error } = useAppSelector((state: any) => state.uom);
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
      console.log('Fetching UOM with name:', name);
      dispatch(fetchItemUomByName(name));
    }
    return () => {
      dispatch(clearSelectedItemUom());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedItemUom) {
      form.setFieldsValue({
        name: selectedItemUom.name || '',
        description: selectedItemUom.description || '',
      });
    }
  }, [selectedItemUom, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<ItemUom> = {
        description: values.description,
      };
      
      await dispatch(updateItemUom({ 
        name: selectedItemUom?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Item UOM Updated Successfully',
        message: `Item UOM "${values.name}" has been updated successfully.`,
      });
      
      message.success('Item UOM updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update item UOM.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update item UOM');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/uom/uom-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  if (loading && !selectedItemUom) {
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
          colorPrimary: '#f59e0b',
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
                        Edit Item UOM
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update unit of measurement information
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
                      title={<span><Box className="w-5 h-5 inline mr-2" />UOM Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="UOM Name"
                            name="name"
                            rules={[{ required: true, message: 'Please input UOM name!' }]}
                          >
                            <Input placeholder="Enter UOM name" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Description"
                            name="description"
                            rules={[{ required: true, message: 'Please input description!' }]}
                          >
                            <TextArea 
                              placeholder="Enter full description" 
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
                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>UOM Name</span>}
                      value={selectedItemUom?.name || 'N/A'} 
                      prefix={<Box className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Description</span>}
                      value={selectedItemUom?.description || 'N/A'}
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
                        <strong>Created:</strong> {selectedItemUom?.created_at ? new Date(selectedItemUom.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created By:</strong> {selectedItemUom?.created_by || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedItemUom?.updated_at ? new Date(selectedItemUom.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Updated By:</strong> {selectedItemUom?.updated_by || 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      UOM name cannot be changed after creation. Only description can be updated.
                    </p>
                    <button style={{
                      fontSize: '14px',
                      color: 'var(--theme-amber-500)',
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

export default EditItemUomPage;