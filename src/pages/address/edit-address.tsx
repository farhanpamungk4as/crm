import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, MapPin } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Switch } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchAddressById, clearSelectedAddress, updateAddress } from '../../store/slices/addressSlice';
import type { Address } from '../../types/address';
import Modal from '../../components/Modal';

const EditAddressPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedAddress, loading, error } = useAppSelector((state) => state.address);
  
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
    if (name) {
      dispatch(fetchAddressById(name));
    }
    return () => {
      dispatch(clearSelectedAddress());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedAddress) {
      form.setFieldsValue({
        name: selectedAddress.name || '',
        address_title: selectedAddress.address_title || '',
        address_type: selectedAddress.address_type || '',
        address_line1: selectedAddress.address_line1 || '',
        address_line2: selectedAddress.address_line2 || '',
        city: selectedAddress.city || '',
        county: selectedAddress.county || '',
        state: selectedAddress.state || '',
        country: selectedAddress.country || '',
        pincode: selectedAddress.pincode || '',
        is_primary_address: selectedAddress.is_primary_address === 1,
        is_shipping_address: selectedAddress.is_shipping_address === 1,
        disabled: selectedAddress.disabled === 1,
      });
    }
  }, [selectedAddress, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<Address> = {
        name: values.name,
        address_title: values.address_title,
        address_type: values.address_type,
        address_line1: values.address_line1,
        address_line2: values.address_line2,
        city: values.city,
        county: values.county,
        state: values.state,
        country: values.country,
        pincode: values.pincode,
        is_primary_address: values.is_primary_address ? 1 : 0,
        is_shipping_address: values.is_shipping_address ? 1 : 0,
        disabled: values.disabled ? 1 : 0,
      };
      
      await dispatch(updateAddress({ 
        id: name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Address Updated Successfully',
        message: `Address "${values.address_title}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Address updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update address data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update address');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/addresss/addresss-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/addresss/addresss-list');
    }
  };

  if (loading && !selectedAddress) {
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
                        Edit Address
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update address information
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
                gridTemplateColumns: '2fr 1fr',
                gap: '24px',
                maxWidth: '1400px',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><MapPin className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Address ID (Name)"
                            name="name"
                            rules={[{ required: true, message: 'Please input address ID!' }]}
                          >
                            <Input placeholder="Enter address ID" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Address Title"
                            name="address_title"
                            rules={[{ required: true, message: 'Please input address title!' }]}
                          >
                            <Input placeholder="Enter address title" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Address Type"
                            name="address_type"
                            rules={[{ required: true, message: 'Please select address type!' }]}
                          >
                            <Select placeholder="Select address type" size="large">
                              <Select.Option value="Billing">Billing</Select.Option>
                              <Select.Option value="Shipping">Shipping</Select.Option>
                              <Select.Option value="Office">Office</Select.Option>
                              <Select.Option value="Warehouse">Warehouse</Select.Option>
                              <Select.Option value="Personal">Personal</Select.Option>
                              <Select.Option value="Other">Other</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Address Details */}
                    <Card 
                      title={<span><MapPin className="w-5 h-5 inline mr-2" />Address Details</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Address Line 1"
                            name="address_line1"
                            rules={[{ required: true, message: 'Please input address line 1!' }]}
                          >
                            <Input placeholder="Street address, P.O. box, company name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Address Line 2"
                            name="address_line2"
                          >
                            <Input placeholder="Apartment, suite, unit, building, floor, etc. (optional)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="City"
                            name="city"
                            rules={[{ required: true, message: 'Please input city!' }]}
                          >
                            <Input placeholder="Enter city" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="County/District"
                            name="county"
                            rules={[{ required: true, message: 'Please input county!' }]}
                          >
                            <Input placeholder="Enter county/district" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="State/Province"
                            name="state"
                            rules={[{ required: true, message: 'Please input state!' }]}
                          >
                            <Input placeholder="Enter state/province" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Country"
                            name="country"
                            rules={[{ required: true, message: 'Please select country!' }]}
                          >
                            <Select placeholder="Select country" size="large" showSearch>
                              <Select.Option value="Indonesia">Indonesia</Select.Option>
                              <Select.Option value="Singapore">Singapore</Select.Option>
                              <Select.Option value="Malaysia">Malaysia</Select.Option>
                              <Select.Option value="Thailand">Thailand</Select.Option>
                              <Select.Option value="Philippines">Philippines</Select.Option>
                              <Select.Option value="Vietnam">Vietnam</Select.Option>
                              <Select.Option value="Australia">Australia</Select.Option>
                              <Select.Option value="United States">United States</Select.Option>
                              <Select.Option value="United Kingdom">United Kingdom</Select.Option>
                              <Select.Option value="Japan">Japan</Select.Option>
                              <Select.Option value="South Korea">South Korea</Select.Option>
                              <Select.Option value="China">China</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Pincode/ZIP"
                            name="pincode"
                            rules={[{ required: true, message: 'Please input pincode!' }]}
                          >
                            <Input placeholder="Enter pincode/ZIP" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Address Settings */}
                    <Card 
                      title={<span><MapPin className="w-5 h-5 inline mr-2" />Address Settings</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Primary Address"
                            name="is_primary_address"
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
                            label="Shipping Address"
                            name="is_shipping_address"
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
                            label="Disabled"
                            name="disabled"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <div style={{ marginTop: '16px', padding: '12px', background: 'var(--theme-bg-tertiary)', borderRadius: '8px' }}>
                        <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', margin: 0, lineHeight: '1.6' }}>
                          <strong>Primary Address:</strong> This will be used as the default address for this entity.<br />
                          <strong>Shipping Address:</strong> This address can be used for shipping purposes.<br />
                          <strong>Disabled:</strong> Disabled addresses won't be available for selection.
                        </p>
                      </div>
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
                        <strong>Title:</strong> {form.getFieldValue('address_title') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Type:</strong> {form.getFieldValue('address_type') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>City:</strong> {form.getFieldValue('city') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Country:</strong> {form.getFieldValue('country') || 'N/A'}
                      </div>
                      <div>
                        <strong>Primary:</strong> {form.getFieldValue('is_primary_address') ? 'Yes' : 'No'}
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
                        <strong>Created:</strong> {selectedAddress?.created_at ? new Date(selectedAddress.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {selectedAddress?.updated_at ? new Date(selectedAddress.updated_at).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Address Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Address Status
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Primary:</strong>{' '}
                        <span style={{ 
                          color: form.getFieldValue('is_primary_address') ? 'var(--theme-emerald-500)' : 'var(--theme-text-tertiary)',
                          fontWeight: 500
                        }}>
                          {form.getFieldValue('is_primary_address') ? '✓ Yes' : '✗ No'}
                        </span>
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Shipping:</strong>{' '}
                        <span style={{ 
                          color: form.getFieldValue('is_shipping_address') ? 'var(--theme-emerald-500)' : 'var(--theme-text-tertiary)',
                          fontWeight: 500
                        }}>
                          {form.getFieldValue('is_shipping_address') ? '✓ Yes' : '✗ No'}
                        </span>
                      </div>
                      <div>
                        <strong>Status:</strong>{' '}
                        <span style={{ 
                          color: form.getFieldValue('disabled') ? 'var(--theme-red-500)' : 'var(--theme-emerald-500)',
                          fontWeight: 500
                        }}>
                          {form.getFieldValue('disabled') ? '✗ Disabled' : '✓ Active'}
                        </span>
                      </div>
                    </div>
                  </Card>

                  {/* Full Address Preview Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Address Preview
                    </h3>
                    <div style={{ 
                      fontSize: '12px', 
                      color: 'var(--theme-text-secondary)', 
                      lineHeight: '1.6',
                      padding: '12px',
                      background: 'var(--theme-bg-tertiary)',
                      borderRadius: '8px'
                    }}>
                      <strong style={{ color: 'var(--theme-text-primary)' }}>
                        {form.getFieldValue('address_title') || 'Address Title'}
                      </strong>
                      <br />
                      {form.getFieldValue('address_line1') || 'Address Line 1'}
                      <br />
                      {form.getFieldValue('address_line2') && (
                        <>
                          {form.getFieldValue('address_line2')}
                          <br />
                        </>
                      )}
                      {form.getFieldValue('city') || 'City'}, {form.getFieldValue('county') || 'County'}
                      <br />
                      {form.getFieldValue('state') || 'State'} {form.getFieldValue('pincode') || 'ZIP'}
                      <br />
                      {form.getFieldValue('country') || 'Country'}
                    </div>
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

export default EditAddressPage;