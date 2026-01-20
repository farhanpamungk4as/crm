import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, FileText, DollarSign, Package } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Switch, InputNumber, DatePicker, Button } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { updateItemPrice, fetchItemPriceByName } from '../../store/slices/itemPriceSlice';
import { fetchItems } from '../../store/slices/itemSlice';
import { fetchPriceLists } from '../../store/slices/priceListSlice';
import type { ItemPrice } from '../../types/itemPrice';
import type { Item } from '../../types/item';
import type { PriceList } from '../../types/priceList';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const EditItemPricePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { name } = useParams<{ name: string }>();
  const [form] = Form.useForm();
  
  const { loading, error, selectedItemPrice } = useAppSelector((state) => state.itemPrice);
  const { items, loading: itemsLoading } = useAppSelector((state) => state.item);
  const { priceLists, loading: priceListsLoading } = useAppSelector((state) => state.priceList);
  
  const [isSaving, setIsSaving] = useState(false);
  
  // Search states
  const [itemSearchValue, setItemSearchValue] = useState('');
  const [priceListSearchValue, setPriceListSearchValue] = useState('');
  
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
    // Fetch initial data
    dispatch(fetchItems({ limit: 10 }));
    dispatch(fetchPriceLists({ limit: 50 }));
    
    // Fetch item price data by name
    if (name) {
      dispatch(fetchItemPriceByName(name));
    }
  }, [dispatch, name]);

  // Populate form when item price data is loaded
  useEffect(() => {
    if (selectedItemPrice) {
      form.setFieldsValue({
        name: selectedItemPrice.name,
        item_ref: selectedItemPrice.item_ref,
        item_name: selectedItemPrice.item_name,
        uom: selectedItemPrice.uom,
        price_list: selectedItemPrice.price_list,
        currency: selectedItemPrice.currency,
        rate: selectedItemPrice.rate,
        selling: selectedItemPrice.selling === 1,
        valid_from: selectedItemPrice.valid_from ? dayjs(selectedItemPrice.valid_from) : null,
        valid_upto: selectedItemPrice.valid_upto ? dayjs(selectedItemPrice.valid_upto) : null,
      });
    }
  }, [selectedItemPrice, form]);

  // Search handlers
  const handleItemSearch = (value: string) => {
    setItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 10 }));
    }
  };

  const handlePriceListSearch = (value: string) => {
    setPriceListSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchPriceLists({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchPriceLists({ limit: 50 }));
    }
  };

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle item selection
  const handleItemSelect = (itemRef: string) => {
    const item = items.find((i: Item) => i.name === itemRef);
    if (item) {
      form.setFieldsValue({
        item_name: item.name,
        uom: item.stock_uom,
      });
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      if (!name) {
        message.error('Item price name is required');
        return;
      }
      
      setIsSaving(true);
      
      const payload: Partial<ItemPrice> = {
        name: values.name,
        item_ref: values.item_ref,
        uom: values.uom,
        item_name: values.item_name,
        price_list: values.price_list,
        selling: values.selling ? 1 : 0,
        currency: values.currency,
        rate: values.rate,
        valid_from: values.valid_from ? dayjs(values.valid_from).format('YYYY-MM-DD') : '',
        valid_upto: values.valid_upto ? dayjs(values.valid_upto).format('YYYY-MM-DD') : '',
      };
      
      await dispatch(updateItemPrice({ name, payload })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Item Price Updated Successfully',
        message: `Item Price "${values.name}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Item price updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update item price data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update item price');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/item-price/item-price-list');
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

  if (!selectedItemPrice && !loading) {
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
              Item Price Not Found
            </h2>
            <p style={{ color: 'var(--theme-text-secondary)' }}>
              The item price you're looking for doesn't exist or has been deleted.
            </p>
            <Button type="primary" onClick={handleCancel}>
              Back to Item Price List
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
                        Edit Item Price
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update item price configuration and settings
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
                      {isSaving ? 'Updating...' : 'Update Item Price'}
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
                            <Input placeholder="e.g., IP-2024-001" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Valid From"
                            name="valid_from"
                            rules={[{ required: true, message: 'Please select valid from date!' }]}
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Valid Upto"
                            name="valid_upto"
                          >
                            <DatePicker style={{ width: '100%' }} size="large" format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Item Information */}
                    <Card 
                      title={<span><Package className="w-5 h-5 inline mr-2" />Item Information</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Item"
                            name="item_ref"
                            rules={[{ required: true, message: 'Please select item!' }]}
                          >
                            <Select
                              placeholder="Select item"
                              showSearch
                              optionFilterProp="children"
                              loading={itemsLoading}
                              onChange={handleItemSelect}
                              onSearch={handleItemSearch}
                              filterOption={false}
                              notFoundContent={itemsLoading ? <Spin size="small" /> : 'No items found'}
                              size="large"
                            >
                              {items.map((item: Item) => (
                                <Select.Option key={item.name} value={item.name}>
                                  {item.name} ({item.item_code})
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Item Name"
                            name="item_name"
                            rules={[{ required: true, message: 'Please input item name!' }]}
                          >
                            <Input placeholder="Auto-filled item name" size="large" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="UOM"
                            name="uom"
                            rules={[{ required: true, message: 'Please input UOM!' }]}
                          >
                            <Input placeholder="Auto-filled UOM" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Price List"
                            name="price_list"
                            rules={[{ required: true, message: 'Please select price list!' }]}
                          >
                            <Select
                              placeholder="Select price list"
                              showSearch
                              optionFilterProp="children"
                              loading={priceListsLoading}
                              onSearch={handlePriceListSearch}
                              filterOption={false}
                              notFoundContent={priceListsLoading ? <Spin size="small" /> : 'No price lists found'}
                              size="large"
                            >
                              {priceLists.map((priceList: PriceList) => (
                                <Select.Option key={priceList.name} value={priceList.price_list}>
                                  {priceList.price_list} ({priceList.currency})
                                </Select.Option>
                              ))}
                            </Select>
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
                            label="Currency" 
                            name="currency"
                            rules={[{ required: true, message: 'Please select currency!' }]}
                          >
                            <Select placeholder="Select currency" size="large">
                              <Select.Option value="IDR">IDR</Select.Option>
                              <Select.Option value="USD">USD</Select.Option>
                              <Select.Option value="EUR">EUR</Select.Option>
                              <Select.Option value="SGD">SGD</Select.Option>
                              <Select.Option value="MYR">MYR</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item 
                            label="Rate" 
                            name="rate"
                            rules={[{ required: true, message: 'Please input rate!' }]}
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value: any) => value!.replace(/\$\s?|(,*)/g, '')}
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
                        <strong>Item:</strong> {form.getFieldValue('item_name') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Price List:</strong> {form.getFieldValue('price_list') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>UOM:</strong> {form.getFieldValue('uom') || 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Currency:</strong> {form.getFieldValue('currency') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Rate:</strong> {form.getFieldValue('rate')?.toLocaleString('id-ID') || '0'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Selling:</strong> {form.getFieldValue('selling') ? 'Yes' : 'No'}
                      </div>
                      <div>
                        <strong>Valid From:</strong> {form.getFieldValue('valid_from') ? dayjs(form.getFieldValue('valid_from')).format('DD/MM/YYYY') : 'Not set'}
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
                        <strong>Name:</strong> {selectedItemPrice?.name || '-'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedItemPrice?.created_at ? dayjs(selectedItemPrice.created_at).format('DD/MM/YYYY HH:mm') : '-'}
                      </div>
                      <div>
                        <strong>Updated:</strong> {selectedItemPrice?.updated_at ? dayjs(selectedItemPrice.updated_at).format('DD/MM/YYYY HH:mm') : '-'}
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
                        <li>Item</li>
                        <li>Item Name</li>
                        <li>UOM</li>
                        <li>Price List</li>
                        <li>Currency</li>
                        <li>Rate</li>
                        <li>Valid From</li>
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
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Item Selection:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Select the item for which you want to set the price.</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Price List:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Choose the price list this item price belongs to.</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Rate:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Enter the price rate for this item.</p>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>Valid From:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>Set the date from which this price is valid.</p>
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Update item price information and configuration. All changes will be saved when you click "Update Item Price".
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

export default EditItemPricePage;