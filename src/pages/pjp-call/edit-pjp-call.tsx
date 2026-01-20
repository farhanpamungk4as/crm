import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, MapPin, Clock, Phone } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Switch, InputNumber, DatePicker, Button } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { updatePJPCall, fetchPJPCallById } from '../../store/slices/pjpCallSlice';
import { fetchCustomers } from '../../store/slices/customerSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchPJPs } from '../../store/slices/pjpSlice';
import type { PJPCall } from '../../types/pjpCall';
import type { Customer } from '../../types/customer';
import type { Branch } from '../../types/branch';
import type { PJP } from '../../types/pjp';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const EditPJPCallPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { id } = useParams<{ id: string }>();
  const [form] = Form.useForm();
  
  const { loading, error, selectedPJPCall } = useAppSelector((state) => state.pjpCall);
  const { customers, loading: customersLoading } = useAppSelector((state) => state.customer);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { pjps, loading: pjpsLoading } = useAppSelector((state) => state.pjp);
  
  const [isSaving, setIsSaving] = useState(false);
  
  // Search states
  const [customerSearchValue, setCustomerSearchValue] = useState('');
  const [branchSearchValue, setBranchSearchValue] = useState('');
  const [pjpSearchValue, setPjpSearchValue] = useState('');
  
  const [modalConfig, setModalConfig] = useState<any>({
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
    // Fetch initial data
    dispatch(fetchCustomers({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
    dispatch(fetchPJPs({ limit: 50 }));
    
    // Fetch PJP call data by ID
    if (id) {
      dispatch(fetchPJPCallById(id));
    }
  }, [dispatch, id]);

  // Populate form when PJP call data is loaded
  useEffect(() => {
    if (selectedPJPCall) {
      form.setFieldsValue({
        permanent_journey_plan_id: selectedPJPCall.permanent_journey_plan_id,
        permanent_journey_plan_stop_id: selectedPJPCall.permanent_journey_plan_stop_id,
        customer_ref: selectedPJPCall.customer_ref,
        customer_name: selectedPJPCall.customer_name,
        branch_ref: selectedPJPCall.branch_ref,
        sales_ref: selectedPJPCall.sales_ref || '',
        sales_person: selectedPJPCall.sales_person || '',
        last_visit: selectedPJPCall.last_visit ? dayjs(selectedPJPCall.last_visit) : null,
        check_in_time: selectedPJPCall.check_in_time ? dayjs(selectedPJPCall.check_in_time) : null,
        check_out_time: selectedPJPCall.check_out_time ? dayjs(selectedPJPCall.check_out_time) : null,
        is_quotation_created: selectedPJPCall.is_quotation_created || false,
        quotation_id: selectedPJPCall.quotation_id || null,
        no_order_reason: selectedPJPCall.no_order_reason || '',
        no_collection_reason: selectedPJPCall.no_collection_reason || '',
        no_order_evidence: selectedPJPCall.no_order_evidence || '',
        no_collection_evidence: selectedPJPCall.no_collection_evidence || '',
        remark: selectedPJPCall.remark || '',
        latitude: selectedPJPCall.latitude || '',
        longitude: selectedPJPCall.longitude || '',
      });
    }
  }, [selectedPJPCall, form]);

  // Search handlers
  const handleCustomerSearch = (value: string) => {
    setCustomerSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchCustomers({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchCustomers({ limit: 1000 }));
    }
  };

  const handleBranchSearch = (value: string) => {
    setBranchSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchBranches({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchBranches({ limit: 1000 }));
    }
  };

  const handlePJPSearch = (value: string) => {
    setPjpSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchPJPs({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchPJPs({ limit: 50 }));
    }
  };

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle customer change
  const handleCustomerChange = (customerRef: string) => {
    const customer = customers.find((c: Customer) => c.name === customerRef);
    if (customer) {
      form.setFieldsValue({
        customer_name: customer.customer,
      });
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (!id) {
        message.error('PJP call ID is required');
        return;
      }
      
      setIsSaving(true);
      
      const payload: Partial<PJPCall> = {
        permanent_journey_plan_id: values.permanent_journey_plan_id,
        permanent_journey_plan_stop_id: values.permanent_journey_plan_stop_id,
        customer_ref: values.customer_ref,
        customer_name: values.customer_name,
        branch_ref: values.branch_ref,
        sales_ref: values.sales_ref || '',
        sales_person: values.sales_person || '',
        last_visit: values.last_visit ? dayjs(values.last_visit).format('YYYY-MM-DD HH:mm:ss') : '',
        check_in_time: values.check_in_time ? dayjs(values.check_in_time).format('YYYY-MM-DD HH:mm:ss') : '',
        check_out_time: values.check_out_time ? dayjs(values.check_out_time).format('YYYY-MM-DD HH:mm:ss') : '',
        is_quotation_created: values.is_quotation_created || false,
        quotation_id: values.quotation_id || null,
        no_order_reason: values.no_order_reason || null,
        no_collection_reason: values.no_collection_reason || null,
        no_order_evidence: values.no_order_evidence || null,
        no_collection_evidence: values.no_collection_evidence || null,
        remark: values.remark || '',
        latitude: values.latitude || '',
        longitude: values.longitude || '',
      };
      
      await dispatch(updatePJPCall({ id, payload })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'PJP Call Updated Successfully',
        message: `PJP Call for customer "${values.customer_name}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('PJP call updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update PJP call data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update PJP call');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/pjp-call/pjp-call-list');
  };

  const handleModalClose = () => {
    setModalConfig((prev: any) => ({ ...prev, isOpen: false }));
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

  if (!selectedPJPCall && !loading) {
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
              PJP Call Not Found
            </h2>
            <p style={{ color: 'var(--theme-text-secondary)' }}>
              The PJP call you're looking for doesn't exist or has been deleted.
            </p>
            <Button type="primary" onClick={handleCancel}>
              Back to PJP Call List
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
                        Edit PJP Call
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update PJP call record information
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
                      {isSaving ? 'Updating...' : 'Update PJP Call'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content - Same structure as Add page */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* PJP Information */}
                    <Card 
                      title={<span><FileText className="w-5 h-5 inline mr-2" />PJP Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="PJP ID"
                            name="permanent_journey_plan_id"
                            rules={[{ required: true, message: 'Please select PJP!' }]}
                          >
                            <Select
                              placeholder="Select PJP"
                              showSearch
                              optionFilterProp="children"
                              loading={pjpsLoading}
                              onSearch={handlePJPSearch}
                              filterOption={false}
                              notFoundContent={pjpsLoading ? <Spin size="small" /> : 'No PJPs found'}
                              size="large"
                            >
                              {pjps.map((pjp: PJP) => (
                                <Select.Option key={pjp.id} value={pjp.id}>
                                  {pjp.name} - {pjp.salesman_name}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="PJP Stop ID"
                            name="permanent_journey_plan_stop_id"
                            rules={[{ required: true, message: 'Please input stop ID!' }]}
                          >
                            <InputNumber 
                              placeholder="Enter stop ID" 
                              min={1}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Customer Information */}
                    <Card 
                      title={<span><Phone className="w-5 h-5 inline mr-2" />Customer Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Customer"
                            name="customer_ref"
                            rules={[{ required: true, message: 'Please select customer!' }]}
                          >
                            <Select
                              placeholder="Select customer"
                              showSearch
                              optionFilterProp="children"
                              loading={customersLoading}
                              onChange={handleCustomerChange}
                              onSearch={handleCustomerSearch}
                              filterOption={false}
                              notFoundContent={customersLoading ? <Spin size="small" /> : 'No customers found'}
                              size="large"
                            >
                              {customers.map((customer: Customer) => (
                                <Select.Option key={customer.name} value={customer.name}>
                                  {customer.customer} ({customer.name})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Customer Name"
                            name="customer_name"
                            rules={[{ required: true, message: 'Please select customer!' }]}
                          >
                            <Input placeholder="Auto-filled customer name" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Branch"
                            name="branch_ref"
                            rules={[{ required: true, message: 'Please select branch!' }]}
                          >
                            <Select
                              placeholder="Select branch"
                              showSearch
                              optionFilterProp="children"
                              loading={branchesLoading}
                              onSearch={handleBranchSearch}
                              filterOption={false}
                              notFoundContent={branchesLoading ? <Spin size="small" /> : 'No branches found'}
                              size="large"
                            >
                              {branches.map((branch: Branch) => (
                                <Select.Option key={branch.code} value={branch.code}>
                                  {branch.name} ({branch.code})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Last Visit"
                            name="last_visit"
                          >
                            <DatePicker 
                              showTime 
                              style={{ width: '100%' }} 
                              size="large" 
                              format="DD/MM/YYYY HH:mm:ss" 
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Sales Information */}
                    <Card 
                      title={<span><Phone className="w-5 h-5 inline mr-2" />Sales Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Sales Reference"
                            name="sales_ref"
                          >
                            <Input placeholder="Enter sales reference" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Sales Person"
                            name="sales_person"
                          >
                            <Input placeholder="Enter sales person name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Visit Time Information */}
                    <Card 
                      title={<span><Clock className="w-5 h-5 inline mr-2" />Visit Time</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Check In Time"
                            name="check_in_time"
                            rules={[{ required: true, message: 'Please select check-in time!' }]}
                          >
                            <DatePicker 
                              showTime 
                              style={{ width: '100%' }} 
                              size="large" 
                              format="DD/MM/YYYY HH:mm:ss" 
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Check Out Time"
                            name="check_out_time"
                            rules={[{ required: true, message: 'Please select check-out time!' }]}
                          >
                            <DatePicker 
                              showTime 
                              style={{ width: '100%' }} 
                              size="large" 
                              format="DD/MM/YYYY HH:mm:ss" 
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Quotation Information */}
                    <Card 
                      title={<span><FileText className="w-5 h-5 inline mr-2" />Quotation Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Quotation Created"
                            name="is_quotation_created"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Quotation ID"
                            name="quotation_id"
                          >
                            <InputNumber 
                              placeholder="Enter quotation ID" 
                              min={1}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="No Order Reason"
                            name="no_order_reason"
                          >
                            <Input.TextArea rows={2} placeholder="Enter reason if no order" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="No Collection Reason"
                            name="no_collection_reason"
                          >
                            <Input.TextArea rows={2} placeholder="Enter reason if no collection" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="No Order Evidence"
                            name="no_order_evidence"
                          >
                            <Input placeholder="Enter evidence URL/path" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="No Collection Evidence"
                            name="no_collection_evidence"
                          >
                            <Input placeholder="Enter evidence URL/path" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Location & Remarks */}
                    <Card 
                      title={<span><MapPin className="w-5 h-5 inline mr-2" />Location & Remarks</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Latitude"
                            name="latitude"
                          >
                            <Input placeholder="e.g., -6.200000" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Longitude"
                            name="longitude"
                          >
                            <Input placeholder="e.g., 106.816666" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Remark"
                            name="remark"
                            rules={[{ required: true, message: 'Please input remark!' }]}
                          >
                            <Input.TextArea rows={3} placeholder="Enter remarks" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Call Summary
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Customer:</strong> {form.getFieldValue('customer_name') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Branch:</strong> {form.getFieldValue('branch_ref') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Sales Person:</strong> {form.getFieldValue('sales_person') || 'Not entered'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Quotation Created:</strong> {form.getFieldValue('is_quotation_created') ? 'Yes' : 'No'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Check-in:</strong> {form.getFieldValue('check_in_time') ? dayjs(form.getFieldValue('check_in_time')).format('DD/MM/YYYY HH:mm') : 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedPJPCall?.created_at ? dayjs(selectedPJPCall.created_at).format('DD/MM/YYYY HH:mm') : '-'}
                      </div>
                      <div>
                        <strong>Updated:</strong> {selectedPJPCall?.updated_at ? dayjs(selectedPJPCall.updated_at).format('DD/MM/YYYY HH:mm') : '-'}
                      </div>
                    </div>
                  </Card>

                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Required Fields
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        <li>PJP ID</li>
                        <li>PJP Stop ID</li>
                        <li>Customer</li>
                        <li>Customer Name</li>
                        <li>Branch</li>
                        <li>Check In Time</li>
                        <li>Check Out Time</li>
                        <li>Remark</li>
                      </ul>
                    </div>
                  </Card>

                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Update PJP call information. All changes will be saved when you click "Update PJP Call".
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
          payload={modalConfig.payload}
        />
      </div>
    </ConfigProvider>
  );
};

export default EditPJPCallPage;