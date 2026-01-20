import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Package, Plus, Trash2 } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, ConfigProvider, theme, InputNumber, Select, Switch, Button, Table, Tag as AntTag } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchItemByName, clearSelectedItem, updateItem } from '../../store/slices/itemSlice';
import { fetchItemUoms } from '../../store/slices/uomSlice';
import type { ItemRequest, ItemUOMRequest, ItemSupplierRequest } from '../../types/item';
import Modal from '../../components/Modal';

const { TextArea } = Input;
const { Option } = Select;

const EditItemPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedItem, loading, error } = useAppSelector((state) => state.item);
  const { itemUoms, loading: uomsLoading } = useAppSelector((state) => state.uom);
  
  const [isSaving, setIsSaving] = useState(false);
  const [uoms, setUoms] = useState<ItemUOMRequest[]>([]);
  const [suppliers, setSuppliers] = useState<ItemSupplierRequest[]>([]);
  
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

  // Fetch UOMs on component mount
  useEffect(() => {
    dispatch(fetchItemUoms({ limit: 1000 }));
  }, [dispatch]);

  useEffect(() => {
    if (name) {
      dispatch(fetchItemByName(name));
    }
    return () => {
      dispatch(clearSelectedItem());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedItem) {
      form.setFieldsValue({
        name: selectedItem.name || '',
        item_code: selectedItem.item_code || '',
        item_name: selectedItem.item_name || '',
        short_item_name: selectedItem.short_item_name || '',
        item_group: selectedItem.item_group || '',
        stock_uom: selectedItem.stock_uom || '',
        disabled: selectedItem.disabled || 0,
        image: selectedItem.image || '',
        description: selectedItem.description || '',
        brand: selectedItem.brand || '',
        weight_per_unit: selectedItem.weight_per_unit || 0,
        weight_uom: selectedItem.weight_uom || '',
      });

      // Load existing UOMs
      if (selectedItem.uoms && selectedItem.uoms.length > 0) {
        setUoms(selectedItem.uoms.map(uom => ({
          name: uom.name,
          item_ref: uom.item_ref,
          uom: uom.uom,
          conversion_factor: uom.conversion_factor,
          level: uom.level,
        })));
      } else {
        setUoms([{ uom: '', conversion_factor: 1, level: '1' }]);
      }

      // Load existing Suppliers
      if (selectedItem.suppliers && selectedItem.suppliers.length > 0) {
        setSuppliers(selectedItem.suppliers.map(supplier => ({
          name: supplier.name,
          item_ref: supplier.item_ref,
          supplier_ref: supplier.supplier_ref,
          division_ref: supplier.division_ref,
          supplier_part_number: supplier.supplier_part_number,
          is_default: supplier.is_default,
        })));
      }
    }
  }, [selectedItem, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // UOM Management
  const handleAddUOM = () => {
    setUoms([...uoms, { uom: '', conversion_factor: 1, level: '1' }]);
  };

  const handleRemoveUOM = (index: number) => {
    if (uoms.length > 1) {
      setUoms(uoms.filter((_, i) => i !== index));
    } else {
      message.warning('At least one UOM is required');
    }
  };

  const handleUOMChange = (index: number, field: keyof ItemUOMRequest, value: any) => {
    const newUoms = [...uoms];
    newUoms[index] = { ...newUoms[index], [field]: value };
    setUoms(newUoms);
  };

  // Supplier Management
  const handleAddSupplier = () => {
    setSuppliers([...suppliers, { 
      supplier_ref: '', 
      division_ref: '', 
      supplier_part_number: '', 
      is_default: 0 
    }]);
  };

  const handleRemoveSupplier = (index: number) => {
    setSuppliers(suppliers.filter((_, i) => i !== index));
  };

  const handleSupplierChange = (index: number, field: keyof ItemSupplierRequest, value: any) => {
    const newSuppliers = [...suppliers];
    newSuppliers[index] = { ...newSuppliers[index], [field]: value };
    setSuppliers(newSuppliers);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      
      // Validate UOMs
      const validUoms = uoms.filter(uom => uom.uom && uom.conversion_factor);
      if (validUoms.length === 0) {
        message.error('Please add at least one valid UOM');
        return;
      }

      // Validate stock_uom exists in UOMs list
      const stockUomExists = validUoms.some(uom => uom.uom === values.stock_uom);
      if (!stockUomExists) {
        message.error('Stock UOM must be included in the UOMs list');
        return;
      }

      setIsSaving(true);
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const updated_by = user?.username || 'admin';

      const payload: ItemRequest = {
        name: selectedItem?.name || values.item_code,
        item_code: values.item_code,
        item_name: values.item_name,
        short_item_name: values.short_item_name,
        item_group: values.item_group,
        stock_uom: values.stock_uom,
        disabled: values.disabled || 0,
        image: values.image || '',
        description: values.description || '',
        brand: values.brand || '',
        weight_per_unit: values.weight_per_unit || 0,
        weight_uom: values.weight_uom || '',
        updated_at: new Date().toISOString(),
        uoms: validUoms.map(uom => ({
          name: uom.name, // Keep existing name if available
          item_ref: uom.item_ref, // Keep existing item_ref if available
          uom: uom.uom,
          conversion_factor: uom.conversion_factor,
          level: uom.level,
        })),
        suppliers: suppliers
          .filter(s => s.supplier_ref && s.division_ref)
          .map(supplier => ({
            name: supplier.name, // Keep existing name if available
            item_ref: supplier.item_ref, // Keep existing item_ref if available
            supplier_ref: supplier.supplier_ref,
            division_ref: supplier.division_ref,
            supplier_part_number: supplier.supplier_part_number,
            is_default: supplier.is_default,
          })),
      };
      
      await dispatch(updateItem({ 
        name: selectedItem?.name || name || '', 
        payload: payload as any
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Item Updated Successfully',
        message: `Item "${values.item_name}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('Item updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update item data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/item/item-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload()
    }
  };

  // UOM Table Columns
  const uomColumns = [
    {
      title: 'UOM',
      key: 'uom',
      render: (_: any, __: any, index: number) => (
        <Select
          placeholder="Select UOM"
          style={{ width: '100%' }}
          value={uoms[index].uom || undefined}
          onChange={(value) => handleUOMChange(index, 'uom', value)}
          showSearch
          optionFilterProp="children"
          filterOption={(input, option) =>
            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
          }
          loading={uomsLoading}
        >
          {itemUoms.map((uom: any) => (
            <Option key={uom.name} value={uom.name}>
              {uom.name} {uom.description && `- ${uom.description}`}
            </Option>
          ))}
        </Select>
      ),
    },
    {
      title: 'Conversion Factor',
      key: 'conversion_factor',
      render: (_: any, __: any, index: number) => (
        <InputNumber
          min={0.001}
          placeholder="1"
          style={{ width: '100%' }}
          value={uoms[index].conversion_factor}
          onChange={(value) => handleUOMChange(index, 'conversion_factor', value || 1)}
        />
      ),
    },
    {
      title: 'Level',
      key: 'level',
      render: (_: any, __: any, index: number) => (
        <Select
          style={{ width: '100%' }}
          value={uoms[index].level}
          onChange={(value) => handleUOMChange(index, 'level', value)}
        >
          <Option value="1">Level 1 (Base)</Option>
          <Option value="2">Level 2</Option>
          <Option value="3">Level 3</Option>
        </Select>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      render: (_: any, __: any, index: number) => (
        <Button
          type="text"
          danger
          icon={<Trash2 className="w-4 h-4" />}
          onClick={() => handleRemoveUOM(index)}
          disabled={uoms.length === 1}
        />
      ),
    },
  ];

  // Supplier Table Columns
  const supplierColumns = [
    {
      title: 'Supplier Ref',
      key: 'supplier_ref',
      render: (_: any, __: any, index: number) => (
        <Input
          placeholder="SP000001"
          value={suppliers[index]?.supplier_ref}
          onChange={(e) => handleSupplierChange(index, 'supplier_ref', e.target.value)}
        />
      ),
    },
    {
      title: 'Division Ref',
      key: 'division_ref',
      render: (_: any, __: any, index: number) => (
        <Input
          placeholder="00071 - BDF"
          value={suppliers[index]?.division_ref}
          onChange={(e) => handleSupplierChange(index, 'division_ref', e.target.value)}
        />
      ),
    },
    {
      title: 'Part Number',
      key: 'supplier_part_number',
      render: (_: any, __: any, index: number) => (
        <Input
          placeholder="82864-04800-64"
          value={suppliers[index]?.supplier_part_number}
          onChange={(e) => handleSupplierChange(index, 'supplier_part_number', e.target.value)}
        />
      ),
    },
    {
      title: 'Default',
      key: 'is_default',
      width: 100,
      render: (_: any, __: any, index: number) => (
        <Switch
          checked={suppliers[index]?.is_default === 1}
          onChange={(checked) => handleSupplierChange(index, 'is_default', checked ? 1 : 0)}
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      render: (_: any, __: any, index: number) => (
        <Button
          type="text"
          danger
          icon={<Trash2 className="w-4 h-4" />}
          onClick={() => handleRemoveSupplier(index)}
        />
      ),
    },
  ];

  if (loading && !selectedItem) {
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
                        Edit Item
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update item information, UOMs, and suppliers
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
                      title={<span><Package className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name (System ID)"
                            name="name"
                            tooltip="This is the system-generated unique identifier"
                          >
                            <Input placeholder="System ID" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Item Code"
                            name="item_code"
                            rules={[{ required: true, message: 'Please input item code!' }]}
                          >
                            <Input placeholder="e.g., BDF0082864" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Item Group"
                            name="item_group"
                            rules={[{ required: true, message: 'Please input item group!' }]}
                          >
                            <Input placeholder="e.g., 00071 - BDF" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Brand"
                            name="brand"
                          >
                            <Input placeholder="e.g., Garnier" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Item Name"
                            name="item_name"
                            rules={[{ required: true, message: 'Please input item name!' }]}
                          >
                            <Input placeholder="Enter full item name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Short Item Name"
                            name="short_item_name"
                            rules={[{ required: true, message: 'Please input short item name!' }]}
                          >
                            <Input placeholder="Enter abbreviated name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Stock UOM"
                            name="stock_uom"
                            rules={[{ required: true, message: 'Please select stock UOM!' }]}
                            tooltip="Stock UOM must be included in the UOMs list below"
                          >
                            <Select
                              placeholder="Select Stock UOM"
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              filterOption={(input, option) =>
                                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                              }
                              loading={uomsLoading}
                              notFoundContent={uomsLoading ? <Spin size="small" /> : 'No UOMs available'}
                            >
                              {itemUoms.map((uom: any) => (
                                <Option key={uom.name} value={uom.name}>
                                  {uom.name} {uom.description && `- ${uom.description}`}
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Status"
                            name="disabled"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px' }}>
                              <Switch 
                                checked={form.getFieldValue('disabled') === 1}
                                checkedChildren="Disabled" 
                                unCheckedChildren="Active"
                                onChange={(checked) => form.setFieldsValue({ disabled: checked ? 1 : 0 })}
                              />
                              <span style={{ fontSize: '14px', color: 'var(--theme-text-secondary)' }}>
                                {form.getFieldValue('disabled') === 1 ? 'Item is disabled' : 'Item is active'}
                              </span>
                            </div>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Weight Per Unit"
                            name="weight_per_unit"
                          >
                            <InputNumber 
                              placeholder="0" 
                              min={0}
                              style={{ width: '100%' }}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Weight UOM"
                            name="weight_uom"
                          >
                            <Select
                              placeholder="Select Weight UOM"
                              size="large"
                              showSearch
                              optionFilterProp="children"
                              filterOption={(input, option) =>
                                (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
                              }
                              loading={uomsLoading}
                              allowClear
                            >
                              {itemUoms.map((uom: any) => (
                                <Option key={uom.name} value={uom.name}>
                                  {uom.name} {uom.description && `- ${uom.description}`}
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Description"
                            name="description"
                          >
                            <TextArea 
                              rows={4} 
                              placeholder="Enter item description" 
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="Image URL"
                            name="image"
                          >
                            <Input placeholder="https://..." size="large" />
                          </Form.Item>
                          {form.getFieldValue('image') && (
                            <div style={{ marginTop: '12px' }}>
                              <img 
                                src={form.getFieldValue('image')} 
                                alt="Item preview"
                                style={{ 
                                  maxWidth: '200px', 
                                  maxHeight: '200px',
                                  borderRadius: '8px',
                                  border: '1px solid var(--theme-border-primary)'
                                }}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                        </Col>
                      </Row>
                    </Card>

                    {/* UOM Information */}
                    <Card 
                      title={<span><Package className="w-5 h-5 inline mr-2" />Unit of Measures (UOMs)</span>}
                      extra={
                        <Button 
                          type="primary" 
                          icon={<Plus className="w-4 h-4" />}
                          onClick={handleAddUOM}
                          size="small"
                        >
                          Add UOM
                        </Button>
                      }
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <div style={{ marginBottom: '12px', padding: '8px 12px', background: 'var(--theme-bg-tertiary)', borderRadius: '6px' }}>
                        <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', margin: 0 }}>
                          💡 <strong>Note:</strong> Stock UOM must be included in this list. Select from the dropdown below.
                        </p>
                      </div>
                      <Table
                        dataSource={uoms.map((_, index) => ({ key: index }))}
                        columns={uomColumns}
                        pagination={false}
                        size="small"
                      />
                    </Card>

                    {/* Supplier Information */}
                    <Card 
                      title={<span><Package className="w-5 h-5 inline mr-2" />Suppliers (Optional)</span>}
                      extra={
                        <Button 
                          type="primary" 
                          icon={<Plus className="w-4 h-4" />}
                          onClick={handleAddSupplier}
                          size="small"
                        >
                          Add Supplier
                        </Button>
                      }
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      {suppliers.length > 0 ? (
                        <Table
                          dataSource={suppliers.map((_, index) => ({ key: index }))}
                          columns={supplierColumns}
                          pagination={false}
                          size="small"
                        />
                      ) : (
                        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--theme-text-secondary)' }}>
                          No suppliers added yet. Click "Add Supplier" to add one.
                        </div>
                      )}
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Item Status
                    </h3>
                    <AntTag 
                      color={selectedItem?.disabled === 0 ? 'success' : 'error'}
                      style={{ 
                        width: '100%', 
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      {selectedItem?.disabled === 0 ? '● Active' : '● Disabled'}
                    </AntTag>
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', marginTop: '12px' }}>
                      {selectedItem?.disabled === 0 ? 'Item is available for transactions' : 'Item is currently disabled'}
                    </p>
                  </Card>

                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Item Code:</strong> {form.getFieldValue('item_code') || 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Item Group:</strong> {form.getFieldValue('item_group') || 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Stock UOM:</strong> {form.getFieldValue('stock_uom') || 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>UOMs Count:</strong> {uoms.length}
                      </div>
                      <div>
                        <strong>Suppliers Count:</strong> {suppliers.length}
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
                        <strong>Created:</strong> {selectedItem?.created_at ? new Date(selectedItem.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created By:</strong> {selectedItem?.created_by || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedItem?.updated_at ? new Date(selectedItem.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Updated By:</strong> {selectedItem?.updated_by || 'N/A'}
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
                        <li>Item Code</li>
                        <li>Item Name</li>
                        <li>Short Item Name</li>
                        <li>Item Group</li>
                        <li>Stock UOM</li>
                        <li>At least one UOM (must include Stock UOM)</li>
                      </ul>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Update item information carefully. Make sure Stock UOM is included in the UOMs list.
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

export default EditItemPage;