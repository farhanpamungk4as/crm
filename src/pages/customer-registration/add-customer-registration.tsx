// pages/customer-registration/AddCustomerRegistrationPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Switch, 
  Row, 
  Col, 
  Card, 
  ConfigProvider, 
  message, 
  InputNumber,
  Table,
  Popconfirm,
  Statistic,
  Spin,
  Tag,
  theme,
  Space,
  Button,
} from 'antd';
import type { MenuProps } from 'antd';
import { 
  ArrowLeft, 
  X, 
  Save,
  Plus,
  MapPin,
  User,
  Building2,
  FileText,
  Package,
  Phone,
  Gift,
  DollarSign,
} from 'lucide-react';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

// Redux
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { 
  createCustomerRegistration,
} from '../../store/slices/customerRegistrationSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchItems, fetchItemByName } from '../../store/slices/itemSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';

// Components
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ActionDropdown from '../../components/ActionDropdown';
import FormModal from '../../components/FormModal';
import Modal from '../../components/Modal';

// Types
import { 
  type CustomerRegistrationRequest,
  type Division,
  type Item,
  type Address,
  type Contact,
} from '../../types/customerRegistration';

import { fetchPriceLists } from '../../store/slices/priceListSlice';
import { fetchSalesPersons } from '../../store/slices/salesPersonSlice';
import type { Division as ApiDivision } from '../../types/division';

const { Option } = Select;

const AddCustomerRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  const [divisionForm] = Form.useForm();
  const [itemForm] = Form.useForm();
  const [addressForm] = Form.useForm();
  const [contactForm] = Form.useForm();

  // Redux State
  const { loading } = useAppSelector((state) => state.customerRegistration);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { items: itemsFromStore, loading: itemsLoading } = useAppSelector((state) => state.item);
  const { divisions: divisionsFromStore, loading: divisionsLoading } = useAppSelector(
    (state) => state.division
  );

  // Theme
  const [isDark, setIsDark] = useState(false);

  // Loading States
  const [isSaving, setIsSaving] = useState(false);

  // Modal States
  const [isDivisionModalOpen, setIsDivisionModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  // Editing Indexes
  const [editingDivisionIndex, setEditingDivisionIndex] = useState<number | null>(null);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);
  const [editingContactIndex, setEditingContactIndex] = useState<number | null>(null);

  // Data Collections
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Search Values
  const [itemSearchValue, setItemSearchValue] = useState('');
  const [divisionSearchValue, setDivisionSearchValue] = useState('');

  const { priceLists, loading: priceListsLoading } = useAppSelector((state) => state.priceList);
const { salesPersons, loading: salesPersonsLoading } = useAppSelector((state) => state.salesPerson);

const [channelsFromApi, setChannelsFromApi] = useState<ApiDivision[]>([]);
const [segmentsFromApi, setSegmentsFromApi] = useState<ApiDivision[]>([]);
const [divisionHeadsFromApi, setDivisionHeadsFromApi] = useState<ApiDivision[]>([]);
const [priceListsFromApi, setPriceListsFromApi] = useState<any[]>([]);
const [salesPersonsFromApi, setSalesPersonsFromApi] = useState<any[]>([]);
const [salesPersonSearchValue, setSalesPersonSearchValue] = useState('');

  // Response Modal
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    payload?: string;
    error?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
  });

  // ==================== DARK MODE OBSERVER ====================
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

  // ==================== INITIAL DATA FETCH ====================
  useEffect(() => {
    dispatch(fetchBranches({ limit: 1000 }));
    dispatch(fetchItems({ limit: 100 }));
    dispatch(fetchDivisions({ 
    limit: 100,
    sub_channel: 'head' 
  })).then((result: any) => {
    if (result.payload?.data) {
      setDivisionHeadsFromApi(result.payload.data);
    }
  });
  
  // TAMBAHKAN INI - Fetch initial sales persons
  dispatch(fetchSalesPersons({ limit: 10 })).then((result: any) => {
    if (result.payload?.data) {
      setSalesPersonsFromApi(result.payload.data);
    }
  });
    
    // Set default values
    form.setFieldsValue({
      registration_date: dayjs(),
      country: 'Indonesia',
      customer_pkp: false,
      docstatus_id: 0,
      workflow_state: 'Draft',
      quotation_created: false,
    });
  }, [dispatch, form]);

  // ==================== CALCULATE TOTALS ====================
  const calculateTotals = () => {
    const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const totalAmount = items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const taxRate = 11; // Default PPN 11%
    const totalTaxes = (totalAmount * taxRate) / 100;
    const grandTotal = totalAmount + totalTaxes;

    return {
      totalQuantity,
      totalAmount,
      totalTaxes,
      grandTotal,
    };
  };

  const totals = calculateTotals();

  // ==================== HANDLERS ====================

  const handleCancel = () => {
    navigate('/dashboard/customer-registration/customer-registration-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/customer-registration/customer-registration-list');
    }
  };

  // ==================== CREATE HANDLER ====================
  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);

      const payload: Partial<CustomerRegistrationRequest> = {
        // Don't include name - let backend generate it
        company: values.company,
        branch_code: values.branch_code,
        quotation_created: values.quotation_created ? 1 : 0,
        branch_ref: values.branch_ref,
        registration_date: values.registration_date 
          ? dayjs(values.registration_date).format('YYYY-MM-DD') 
          : dayjs().format('YYYY-MM-DD'),
        customer_name: values.customer_name,
        nik: values.nik,
        customer_pkp: values.customer_pkp ? 1 : 0,
        latitude: values.latitude,
        longitude: values.longitude,
        customer_type: values.customer_type,
        customer_group: values.customer_group,
        territory: values.territory,
        npwp_name: values.npwp_name,
        npwp_no: values.npwp_no,
        customer_main_channel: values.customer_main_channel,
        workflow_state: 'Pending Approval',
        docstatus_id: 0,
        total_quantity: totals.totalQuantity,
        total_amount: totals.totalAmount,
        total_taxes_and_charge: totals.totalTaxes,
        grand_total: totals.grandTotal,
        divisions: divisions,
        items: items,
        addresses: addresses,
        contacts: contacts,
      };

      await dispatch(createCustomerRegistration(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Customer Registration Created',
        message: `New customer registration has been created successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });

      message.success('Customer registration created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create customer registration.',
        error: backendError?.error || err?.message || 'Unexpected error occurred',
      });
      message.error(err?.message || 'Failed to create customer registration');
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== SEARCH HANDLERS ====================
  const handleItemSearch = (value: string) => {
    setItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 100 }));
    }
  };

  const handleDivisionSearch = (value: string) => {
    setDivisionSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchDivisions({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchDivisions({ limit: 100 }));
    }
  };
  // ==================== DIVISION CASCADE HANDLERS ====================
const handleDivisionCodeChange = async (divisionName: string) => {
  try {
    // Reset fields
    divisionForm.setFieldsValue({
      channel_code: undefined,
      segment_code: undefined,
      price_list_code: undefined,
    });

    // Reset state
    setChannelsFromApi([]);
    setSegmentsFromApi([]);
    setPriceListsFromApi([]);

    // Fetch channels
    const channelResult = await dispatch(fetchDivisions({ 
      limit: 100,
      sub_channel: 'channel',
      parent_division: divisionName 
    })).unwrap();
    
    setChannelsFromApi(channelResult.data || []);
    
    // Fetch price lists berdasarkan division_head
    const priceListResult = await dispatch(fetchPriceLists({
      limit: 100,
      division_head: divisionName
    })).unwrap();
    
    setPriceListsFromApi(priceListResult.data || []);
    
    if (!channelResult.data || channelResult.data.length === 0) {
      message.warning('No channels found for this division');
    }
    
  } catch (error) {
    console.error('Error fetching channels/price lists:', error);
    message.error('Failed to load channels and price lists');
    setChannelsFromApi([]);
    setSegmentsFromApi([]);
    setPriceListsFromApi([]);
  }
};

const handleChannelCodeChange = async (channelCode: string) => {
  try {
    // Reset segment field
    divisionForm.setFieldsValue({
      segment_code: undefined,
    });

    // Get division code from form
    const divisionCode = divisionForm.getFieldValue('division_code');
    
    if (!divisionCode) {
      message.warning('Please select division first');
      return;
    }

    // Fetch segments
    const result = await dispatch(fetchDivisions({ 
      limit: 100,
      sub_channel: 'Last Sub Channel',
      division_head: divisionCode,
      channel: channelCode
    })).unwrap();

    setSegmentsFromApi(result.data || []);
    
    if (!result.data || result.data.length === 0) {
      message.warning('No segments found for this channel');
    }
    
  } catch (error) {
    console.error('Error fetching segments:', error);
    message.error('Failed to load segments');
    setSegmentsFromApi([]);
  }
};

const handleSalesPersonSearch = (value: string) => {
  setSalesPersonSearchValue(value);
  if (value && value.length >= 2) {
    dispatch(fetchSalesPersons({ limit: 50, name: value })).then((result: any) => {
      if (result.payload?.data) {
        setSalesPersonsFromApi(result.payload.data);
      }
    });
  } else if (!value) {
    dispatch(fetchSalesPersons({ limit: 10 })).then((result: any) => {
      if (result.payload?.data) {
        setSalesPersonsFromApi(result.payload.data);
      }
    });
  }
};

  // ==================== DIVISION HANDLERS ====================
  const handleOpenDivisionModal = (index?: number) => {
    if (index !== undefined) {
      setEditingDivisionIndex(index);
      divisionForm.setFieldsValue({
        ...divisions[index],
        send_to_principal: divisions[index].send_to_principal === 1,
      });
    } else {
      setEditingDivisionIndex(null);
      divisionForm.resetFields();
       setChannelsFromApi([]);
    setSegmentsFromApi([]);
    setPriceListsFromApi([]);
    }
    setIsDivisionModalOpen(true);
  };

  const handleSaveDivision = () => {
    divisionForm.validateFields().then((values) => {
      const newDivision: Division = {
        ...values,
        send_to_principal: values.send_to_principal ? 1 : 0,
      };

      if (editingDivisionIndex !== null) {
        const updated = [...divisions];
        updated[editingDivisionIndex] = newDivision;
        setDivisions(updated);
        message.success('Division updated successfully');
      } else {
        setDivisions([...divisions, newDivision]);
        message.success('Division added successfully');
      }

      setIsDivisionModalOpen(false);
      divisionForm.resetFields();
      setEditingDivisionIndex(null);
    });
  };

  const handleDeleteDivision = (index: number) => {
    setDivisions(divisions.filter((_, i) => i !== index));
    message.success('Division deleted successfully');
  };

  // ==================== ITEM HANDLERS ====================
  const handleOpenItemModal = (index?: number) => {
    if (index !== undefined) {
      setEditingItemIndex(index);
      itemForm.setFieldsValue({
        ...items[index],
        is_free_item: items[index].is_free_item === 1,
      });
    } else {
      setEditingItemIndex(null);
      itemForm.resetFields();
      itemForm.setFieldsValue({
        quantity: 0,
        qty_lvl_1: 0,
        qty_lvl_2: 0,
        qty_lvl_3: 0,
        conv_lvl_1: 1,
        conv_lvl_2: 0,
        conv_lvl_3: 0,
        price_list_rate: 0,
        discount_percentage: 0,
        discount_amount: 0,
        is_free_item: false,
      });
    }
    setIsItemModalOpen(true);
  };

  const handleItemSelect = async (itemName: string) => {
    try {
      message.loading({ content: 'Loading item details...', key: 'itemLoad' });
      
      const item = await dispatch(fetchItemByName(itemName)).unwrap();
      
      message.success({ content: 'Item loaded successfully', key: 'itemLoad', duration: 2 });
      
      if (item) {
        const uoms = item.uoms || [];
        
        let uom_lvl_1 = '', conv_lvl_1 = 1;
        let uom_lvl_2: string | null = null, conv_lvl_2 = 0;
        let uom_lvl_3: string | null = null, conv_lvl_3 = 0;
        
        uoms.forEach((uomItem: any) => {
          if (uomItem.level === '1') {
            uom_lvl_1 = uomItem.uom;
            conv_lvl_1 = uomItem.conversion_factor || 1;
          } else if (uomItem.level === '2') {
            uom_lvl_2 = uomItem.uom;
            conv_lvl_2 = uomItem.conversion_factor || 0;
          } else if (uomItem.level === '3') {
            uom_lvl_3 = uomItem.uom;
            conv_lvl_3 = uomItem.conversion_factor || 0;
          }
        });
        
        if (!uom_lvl_1) {
          uom_lvl_1 = item.stock_uom;
          conv_lvl_1 = 1;
        }
        
        itemForm.setFieldsValue({
          item_name: item.item_name,
          item_code: item.item_code,
          uom: item.stock_uom,
          weight_per_unit: item.weight_per_unit,
          uom_lvl_1: uom_lvl_1,
          conv_lvl_1: conv_lvl_1,
          qty_lvl_1: 0,
          uom_lvl_2: uom_lvl_2,
          conv_lvl_2: conv_lvl_2,
          qty_lvl_2: 0,
          uom_lvl_3: uom_lvl_3,
          conv_lvl_3: conv_lvl_3,
          qty_lvl_3: 0,
        });
      }
    } catch (error: any) {
      console.error('Error fetching item details:', error);
      message.error({ 
        content: error?.message || 'Failed to load item details', 
        key: 'itemLoad',
        duration: 3
      });
    }
  };

  const handleQtyLevelChange = (value: number | null, level: number) => {
    if (value === null || value === undefined) {
      value = 0;
    }
    
    const conv_lvl_1 = itemForm.getFieldValue('conv_lvl_1') || 1;
    const conv_lvl_2 = itemForm.getFieldValue('conv_lvl_2') || 0;
    const conv_lvl_3 = itemForm.getFieldValue('conv_lvl_3') || 0;
    
    const uom_lvl_2 = itemForm.getFieldValue('uom_lvl_2');
    const uom_lvl_3 = itemForm.getFieldValue('uom_lvl_3');
    
    // Validation for level 2
    if (level === 2) {
      if (!uom_lvl_2 || uom_lvl_2 === 'N/A if not available' || conv_lvl_2 <= 0) {
        message.warning('Level 2 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid');
        itemForm.setFieldsValue({ qty_lvl_2: 0 });
        return;
      }
    }
    
    // Validation for level 3
    if (level === 3) {
      if (!uom_lvl_3 || uom_lvl_3 === 'N/A if not available' || conv_lvl_3 <= 0) {
        message.warning('Level 3 tidak tersedia atau tidak memiliki UOM/conversion factor yang valid');
        itemForm.setFieldsValue({ qty_lvl_3: 0 });
        return;
      }
    }
    
    let qty_lvl_1 = level === 1 ? value : (itemForm.getFieldValue('qty_lvl_1') || 0);
    let qty_lvl_2 = level === 2 ? value : (itemForm.getFieldValue('qty_lvl_2') || 0);
    let qty_lvl_3 = level === 3 ? value : (itemForm.getFieldValue('qty_lvl_3') || 0);
    
    const totalFromLevel1 = qty_lvl_1 * conv_lvl_1;
    const totalFromLevel2 = qty_lvl_2 * conv_lvl_2;
    const totalFromLevel3 = qty_lvl_3 * conv_lvl_3;
    
    const totalQuantity = totalFromLevel1 + totalFromLevel2 + totalFromLevel3;
    
    itemForm.setFieldsValue({
      quantity: totalQuantity,
    });
  };

  const handleSaveItem = async () => {
    try {
      const values = await itemForm.validateFields();
      
      const qty_lvl_1 = Number(values.qty_lvl_1) || 0;
      const qty_lvl_2 = Number(values.qty_lvl_2) || 0;
      const qty_lvl_3 = Number(values.qty_lvl_3) || 0;
      const conv_lvl_1 = Number(values.conv_lvl_1) || 1;
      const conv_lvl_2 = Number(values.conv_lvl_2) || 0;
      const conv_lvl_3 = Number(values.conv_lvl_3) || 0;

      const totalQuantity = (qty_lvl_1 * conv_lvl_1) + (qty_lvl_2 * conv_lvl_2) + (qty_lvl_3 * conv_lvl_3);
      
      const priceListRate = values.price_list_rate || 0;
      const discountPercentage = values.discount_percentage || 0;
      const discountAmount = values.discount_amount || 0;
      
      const priceBeforeDiscount = priceListRate;
      const totalDiscountAmount = discountAmount + (priceListRate * discountPercentage / 100);
      const priceAfterDiscount = priceListRate - totalDiscountAmount;
      const amountBeforeDiscount = totalQuantity * priceBeforeDiscount;
      const amountAfterDiscount = totalQuantity * priceAfterDiscount;
      const amount = amountAfterDiscount;
      
      let uomAndConversion = `${values.uom_lvl_1}:${conv_lvl_1}`;
      if (values.uom_lvl_2) {
        uomAndConversion += `,${values.uom_lvl_2}:${conv_lvl_2}`;
      }
      if (values.uom_lvl_3) {
        uomAndConversion += `,${values.uom_lvl_3}:${conv_lvl_3}`;
      }
      
      const itemData: Item = {
        ...values,
        quantity: totalQuantity,
        price_before_discount: priceBeforeDiscount,
        price_after_discount: priceAfterDiscount,
        amount: amount,
        amount_before_discount: amountBeforeDiscount,
        amount_after_discount: amountAfterDiscount,
        total_discount_amount: totalDiscountAmount * totalQuantity,
        is_free_item: values.is_free_item ? 1 : 0,
        qty_lvl_1: qty_lvl_1,
        qty_lvl_2: qty_lvl_2,
        qty_lvl_3: qty_lvl_3,
        conv_lvl_1: conv_lvl_1,
        conv_lvl_2: conv_lvl_2,
        conv_lvl_3: conv_lvl_3,
        uom_and_conversion: uomAndConversion,
        available_quantity: values.available_quantity || 0,
        allocated_qty: values.allocated_qty || 0,
      };

      if (editingItemIndex !== null) {
        const updated = [...items];
        updated[editingItemIndex] = itemData;
        setItems(updated);
        message.success('Item updated successfully');
      } else {
        setItems([...items, itemData]);
        message.success('Item added successfully');
      }

      setIsItemModalOpen(false);
      itemForm.resetFields();
      setEditingItemIndex(null);
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  const handleDeleteItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
    message.success('Item deleted successfully');
  };

  // ==================== ADDRESS HANDLERS ====================
  const handleOpenAddressModal = (index?: number) => {
    if (index !== undefined) {
      setEditingAddressIndex(index);
      addressForm.setFieldsValue({
        ...addresses[index],
        set_as_billing_address: addresses[index].set_as_billing_address === 1,
        set_as_shipping_address: addresses[index].set_as_shipping_address === 1,
        set_as_npwp_address: addresses[index].set_as_npwp_address === 1,
      });
    } else {
      setEditingAddressIndex(null);
      addressForm.resetFields();
      addressForm.setFieldsValue({
        country: 'Indonesia',
      });
    }
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = () => {
    addressForm.validateFields().then((values) => {
      const newAddress: Address = {
        ...values,
        set_as_billing_address: values.set_as_billing_address ? 1 : 0,
        set_as_shipping_address: values.set_as_shipping_address ? 1 : 0,
        set_as_npwp_address: values.set_as_npwp_address ? 1 : 0,
      };

      if (editingAddressIndex !== null) {
        const updated = [...addresses];
        updated[editingAddressIndex] = newAddress;
        setAddresses(updated);
        message.success('Address updated successfully');
      } else {
        setAddresses([...addresses, newAddress]);
        message.success('Address added successfully');
      }

      setIsAddressModalOpen(false);
      addressForm.resetFields();
      setEditingAddressIndex(null);
    });
  };

  const handleDeleteAddress = (index: number) => {
    setAddresses(addresses.filter((_, i) => i !== index));
    message.success('Address deleted successfully');
  };

  // ==================== CONTACT HANDLERS ====================
  const handleOpenContactModal = (index?: number) => {
    if (index !== undefined) {
      setEditingContactIndex(index);
      contactForm.setFieldsValue(contacts[index]);
    } else {
      setEditingContactIndex(null);
      contactForm.resetFields();
    }
    setIsContactModalOpen(true);
  };

  const handleSaveContact = () => {
    contactForm.validateFields().then((values) => {
      const newContact: Contact = { ...values };

      if (editingContactIndex !== null) {
        const updated = [...contacts];
        updated[editingContactIndex] = newContact;
        setContacts(updated);
        message.success('Contact updated successfully');
      } else {
        setContacts([...contacts, newContact]);
        message.success('Contact added successfully');
      }

      setIsContactModalOpen(false);
      contactForm.resetFields();
      setEditingContactIndex(null);
    });
  };

  const handleDeleteContact = (index: number) => {
    setContacts(contacts.filter((_, i) => i !== index));
    message.success('Contact deleted successfully');
  };

  // ==================== ACTION MENU ITEMS ====================
  const actionMenuItems: MenuProps['items'] = [
    {
      key: 'create',
      label: 'Create Registration',
      icon: <Save className="w-4 h-4" />,
      onClick: handleCreate,
      disabled: isSaving,
    },
  ];

  // ==================== TABLE COLUMNS ====================
  const divisionColumns = [
    { 
      title: 'Division Code', 
      dataIndex: 'division_code', 
      key: 'division_code',
      width: 150,
    },
    { 
      title: 'Channel', 
      dataIndex: 'channel_code', 
      key: 'channel_code',
      width: 200,
    },
    { 
      title: 'Segment', 
      dataIndex: 'segment_code', 
      key: 'segment_code',
      width: 150,
    },
    { 
      title: 'Price List', 
      dataIndex: 'price_list_code', 
      key: 'price_list_code',
      width: 180,
    },
    { 
      title: 'Salesman', 
      dataIndex: 'salesman', 
      key: 'salesman',
      width: 120,
    },
    { 
      title: 'Sales Frequency', 
      dataIndex: 'sales_frequency', 
      key: 'sales_frequency',
      width: 150,
    },
    {
      title: 'Send to Principal',
      dataIndex: 'send_to_principal',
      key: 'send_to_principal',
      width: 130,
      render: (val: number) => (
        <Tag color={val === 1 ? 'green' : 'default'}>
          {val === 1 ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleOpenDivisionModal(index)}
            size="small"
          />
          <Popconfirm
            title="Delete this division?"
            onConfirm={() => handleDeleteDivision(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const itemColumns = [
    { 
      title: 'Item Code', 
      dataIndex: 'item_code', 
      key: 'item_code',
      width: 120,
    },
    { 
      title: 'Item Name', 
      dataIndex: 'item_name', 
      key: 'item_name',
      width: 250,
      ellipsis: true,
    },
    { 
      title: 'Qty', 
      dataIndex: 'quantity', 
      key: 'quantity',
      width: 80,
      align: 'right' as const,
    },
    { 
      title: 'UOM', 
      dataIndex: 'uom', 
      key: 'uom',
      width: 70,
    },
    {
      title: 'Qty Lvl 3',
      dataIndex: 'qty_lvl_3',
      key: 'qty_lvl_3',
      width: 100,
      align: 'right' as const,
      render: (val: number, record: Item) => (
        <span>{val || 0} {record.uom_lvl_3 || ''}</span>
      ),
    },
    {
      title: 'Qty Lvl 1',
      dataIndex: 'qty_lvl_1',
      key: 'qty_lvl_1',
      width: 100,
      align: 'right' as const,
      render: (val: number, record: Item) => (
        <span>{val || 0} {record.uom_lvl_1 || ''}</span>
      ),
    },
    { 
      title: 'Price', 
      dataIndex: 'price_list_rate', 
      key: 'price_list_rate',
      width: 120,
      align: 'right' as const,
      render: (val: number) => `Rp ${(val || 0).toLocaleString('id-ID')}`,
    },
    { 
      title: 'Amount', 
      dataIndex: 'amount', 
      key: 'amount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => `Rp ${(val || 0).toLocaleString('id-ID')}`,
    },
    {
      title: 'Free',
      dataIndex: 'is_free_item',
      key: 'is_free_item',
      width: 60,
      render: (val: number) => val === 1 ? <Gift className="w-4 h-4 text-green-500" /> : null,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleOpenItemModal(index)}
            size="small"
          />
          <Popconfirm
            title="Delete this item?"
            onConfirm={() => handleDeleteItem(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const addressColumns = [
    { 
      title: 'Address', 
      dataIndex: 'address_line_1', 
      key: 'address_line_1',
      width: 200,
      ellipsis: true,
    },
    { 
      title: 'City', 
      dataIndex: 'citytown', 
      key: 'citytown',
      width: 180,
    },
    { 
      title: 'State', 
      dataIndex: 'stateprovince', 
      key: 'stateprovince',
      width: 120,
    },
    { 
      title: 'Type', 
      dataIndex: 'address_type', 
      key: 'address_type',
      width: 100,
      render: (val: string) => <Tag>{val}</Tag>,
    },
    {
      title: 'Billing',
      dataIndex: 'set_as_billing_address',
      key: 'set_as_billing_address',
      width: 80,
      render: (val: number) => val === 1 ? <Tag color="blue">Yes</Tag> : null,
    },
    {
      title: 'Shipping',
      dataIndex: 'set_as_shipping_address',
      key: 'set_as_shipping_address',
      width: 80,
      render: (val: number) => val === 1 ? <Tag color="green">Yes</Tag> : null,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleOpenAddressModal(index)}
            size="small"
          />
          <Popconfirm
            title="Delete this address?"
            onConfirm={() => handleDeleteAddress(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const contactColumns = [
    { 
      title: 'Full Name', 
      dataIndex: 'full_name', 
      key: 'full_name',
      width: 200,
    },
    { 
      title: 'Phone', 
      dataIndex: 'phone', 
      key: 'phone',
      width: 150,
    },
    { 
      title: 'Email', 
      dataIndex: 'email_address', 
      key: 'email_address',
      width: 220,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, __: any, index: number) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            onClick={() => handleOpenContactModal(index)}
            size="small"
          />
          <Popconfirm
            title="Delete this contact?"
            onConfirm={() => handleDeleteContact(index)}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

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
                      onClick={() => navigate('/dashboard/customer-registration/customer-registration-list')}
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
                        Create New Customer Registration
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Fill in the form to create a new customer registration
                      </p>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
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
                    
                    <ActionDropdown
                      items={actionMenuItems}
                      buttonText="Create"
                      buttonType="primary"
                      buttonIcon={<Save className="w-4 h-4" />}
                      loading={isSaving}
                    />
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
                        <Col span={8}>
                          <Form.Item label="Registration Name" name="name">
                            <Input placeholder="Auto-generated" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Registration Date"
                            name="registration_date"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Company"
                            name="company"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Branch"
                            name="branch_code"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Select
                              placeholder="Select branch"
                              showSearch
                              optionFilterProp="children"
                              loading={branchesLoading}
                            >
                              {branches?.map((branch: any) => (
                                <Option key={branch.code} value={branch.code}>
                                  {branch.name} ({branch.code})
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                          <Form.Item name="branch_ref" hidden><Input /></Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item label="Workflow State" name="workflow_state">
                            <Tag color="default">Draft</Tag>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item label="Document Status" name="docstatus_id">
                            <div style={{ 
                              padding: '8px 12px',
                              borderRadius: '6px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '8px',
                              background: 'var(--theme-bg-tertiary)',
                              color: 'var(--theme-text-primary)',
                              border: '2px solid var(--theme-yellow-500)',
                              fontWeight: 600,
                              fontSize: '14px'
                            }}>
                              <span style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: 'var(--theme-yellow-500)'
                              }} />
                              Draft
                            </div>
                          </Form.Item>
                        </Col>
                         <Col span={8}>
                              {/* MODIFIED: Quotation Created - GANTI KE SWITCH & EDITABLE SAAT SUBMITTED */}
                              <Form.Item 
                                label="Quotation Created" 
                                name="quotation_created"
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

                    {/* Customer Information */}
                    <Card 
                      title={<span><User className="w-5 h-5 inline mr-2" />Customer Information</span>}
                      style={{ borderRadius: '12px', marginTop: '24px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Customer Name"
                            name="customer_name"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="NIK"
                            name="nik"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Customer Type"
                            name="customer_type"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Select>
                              <Option value="Individual">Individual</Option>
                              <Option value="Company">Company</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Customer Group"
                            name="customer_group"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Select>
                              <Option value="Individual">Individual</Option>
                              <Option value="Commercial">Commercial</Option>
                              <Option value="Government">Government</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Territory"
                            name="territory"
                            rules={[{ required: true, message: 'Required' }]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item label="Main Channel" name="customer_main_channel">
                            <Select>
                              <Option value="General Trade">General Trade</Option>
                              <Option value="Modern Trade">Modern Trade</Option>
                              <Option value="Horeca">Horeca</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Customer PKP"
                            name="customer_pkp"
                            valuePropName="checked"
                          >
                            <Switch checkedChildren="Yes" unCheckedChildren="No" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Location */}
                    <Card 
                      title={<span><MapPin className="w-5 h-5 inline mr-2" />Location</span>}
                      style={{ borderRadius: '12px', marginTop: '24px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="Latitude" name="latitude">
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="Longitude" name="longitude">
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* NPWP Information */}
                    <Card 
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />NPWP Information</span>}
                      style={{ borderRadius: '12px', marginTop: '24px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item label="NPWP Name" name="npwp_name">
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item label="NPWP No" name="npwp_no">
                            <Input />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Divisions */}
                  <Card 
                    title={<span><Building2 className="w-5 h-5 inline mr-2" />Divisions ({divisions.length})</span>}
                    style={{ borderRadius: '12px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={() => handleOpenDivisionModal()}
                      >
                        Add Division
                      </Button>
                    }
                  >
                    <Table
                      columns={divisionColumns}
                      dataSource={divisions}
                      rowKey={(_, index) => String(index)}
                      pagination={false}
                      scroll={{ x: 1100 }}
                      size="small"
                      locale={{ emptyText: 'No divisions added yet. Click "Add Division" to create one.' }}
                    />
                  </Card>

                  {/* Items */}
                  <Card 
                    title={<span><Package className="w-5 h-5 inline mr-2" />Items ({items.length})</span>}
                    style={{ borderRadius: '12px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={() => handleOpenItemModal()}
                      >
                        Add Item
                      </Button>
                    }
                  >
                    <Table
                      columns={itemColumns}
                      dataSource={items}
                      rowKey={(_, index) => String(index)}
                      pagination={false}
                      scroll={{ x: 1200 }}
                      size="small"
                      locale={{ emptyText: 'No items added yet. Click "Add Item" to create one.' }}
                      rowClassName={(record) => record.is_free_item === 1 ? 'bg-green-50 dark:bg-green-900/20' : ''}
                    />
                  </Card>

                  {/* Addresses */}
                  <Card 
                    title={<span><MapPin className="w-5 h-5 inline mr-2" />Addresses ({addresses.length})</span>}
                    style={{ borderRadius: '12px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={() => handleOpenAddressModal()}
                      >
                        Add Address
                      </Button>
                    }
                  >
                    <Table
                      columns={addressColumns}
                      dataSource={addresses}
                      rowKey={(_, index) => String(index)}
                      pagination={false}
                      scroll={{ x: 900 }}
                      size="small"
                      locale={{ emptyText: 'No addresses added yet. Click "Add Address" to create one.' }}
                    />
                  </Card>

                  {/* Contacts */}
                  <Card 
                    title={<span><Phone className="w-5 h-5 inline mr-2" />Contacts ({contacts.length})</span>}
                    style={{ borderRadius: '12px' }}
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={() => handleOpenContactModal()}
                      >
                        Add Contact
                      </Button>
                    }
                  >
                    <Table
                      columns={contactColumns}
                      dataSource={contacts}
                      rowKey={(_, index) => String(index)}
                      pagination={false}
                      scroll={{ x: 600 }}
                      size="small"
                      locale={{ emptyText: 'No contacts added yet. Click "Add Contact" to create one.' }}
                    />
                  </Card>

                  {/* Summary Card */}
                  <Card 
                    title={<span><DollarSign className="w-5 h-5 inline mr-2" />Summary</span>}
                    style={{ borderRadius: '12px' }}
                  >
                    <Row gutter={16}>
                      <Col span={6}>
                        <Statistic
                          title="Total Quantity"
                          value={Math.round(totals.totalQuantity)}
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title="Total Amount"
                          value={Math.round(totals.totalAmount)}
                          prefix="Rp"
                          formatter={(value) => `${Number(value).toLocaleString('id-ID')}`}
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title="Total Taxes"
                          value={Math.round(totals.totalTaxes)}
                          prefix="Rp"
                          formatter={(value) => `${Number(value).toLocaleString('id-ID')}`}
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title="Grand Total"
                          value={Math.round(totals.grandTotal)}
                          prefix="Rp"
                          valueStyle={{ color: '#10b981', fontWeight: 600 }}
                          formatter={(value) => `${Number(value).toLocaleString('id-ID')}`}
                        />
                      </Col>
                    </Row>
                  </Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Quick Summary
                    </h3>

                    <Statistic
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Quantity</span>}
                      value={Math.round(totals.totalQuantity)}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />

                    <Statistic
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Grand Total</span>}
                      value={Math.round(totals.grandTotal)}
                      prefix="Rp"
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '16px', fontWeight: 600 }}
                      style={{ marginTop: '16px' }}
                      formatter={(value) => `${Number(value).toLocaleString('id-ID')}`}
                    />
                  </Card>

                  {/* Details Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Divisions:</strong> {divisions.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Items:</strong> {items.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Addresses:</strong> {addresses.length}
                      </div>
                      <div>
                        <strong>Contacts:</strong> {contacts.length}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>
      </div>

      {/* Response Modal */}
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

      {/* ==================== MODALS ==================== */}

      {/* Division Modal */}
    {/* Division Modal */}
<FormModal
  isOpen={isDivisionModalOpen}
  onClose={() => {
    setIsDivisionModalOpen(false);
    divisionForm.resetFields();
    setEditingDivisionIndex(null);
    setChannelsFromApi([]);
    setSegmentsFromApi([]);
    setPriceListsFromApi([]);
  }}
  onSave={handleSaveDivision}
  title={editingDivisionIndex !== null ? 'Edit Division' : 'Add Division'}
  saveButtonText={editingDivisionIndex !== null ? 'Update' : 'Add'}
  width={800}
  loading={false}
  isDark={isDark}
>
  <Form form={divisionForm} layout="vertical">
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          label="Division Code"
          name="division_code"
          rules={[{ required: true, message: 'Required' }]}
        >
          <Select
            placeholder="Select division"
            showSearch
            optionFilterProp="children"
            loading={divisionsLoading}
            onChange={handleDivisionCodeChange}
            onSearch={handleDivisionSearch}
            filterOption={(input, option) => {
              const label = option?.children?.toString().toLowerCase() || '';
              return label.includes(input.toLowerCase());
            }}
          >
            {divisionHeadsFromApi?.map((div: any) => (
              <Option key={div.name || div.code} value={div.name || div.code}>
                {div.name || div.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          label="Channel Code"
          name="channel_code"
          rules={[{ required: true, message: 'Required' }]}
        >
          <Select
            placeholder="Select channel"
            showSearch
            optionFilterProp="children"
            loading={divisionsLoading}
            onChange={handleChannelCodeChange}
            disabled={!divisionForm.getFieldValue('division_code')}
            notFoundContent={
              divisionsLoading ? <Spin size="small" /> : 
              channelsFromApi.length === 0 ? 'Please select a division first' : 'No channels available'
            }
          >
            {channelsFromApi.map((channel) => (
              <Option 
                key={channel.name || channel.division_code} 
                value={channel.name || channel.name}
              >
                {channel.division_name || channel.name} ({channel.division_code})
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          label="Segment Code"
          name="segment_code"
          rules={[{ required: true, message: 'Required' }]}
        >
          <Select
            placeholder="Select segment"
            showSearch
            optionFilterProp="children"
            loading={divisionsLoading}
            disabled={!divisionForm.getFieldValue('channel_code')}
            notFoundContent={
              divisionsLoading ? <Spin size="small" /> : 
              segmentsFromApi.length === 0 ? 'Please select a channel first' : 'No segments available'
            }
          >
            {segmentsFromApi.map((segment) => (
              <Option 
                key={segment.name || segment.division_code} 
                value={segment.name}
              >
                {segment.name} ({segment.division_code})
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          label="Price List Code"
          name="price_list_code"
          rules={[{ required: true, message: 'Required' }]}
        >
          <Select
            placeholder="Select price list"
            showSearch
            optionFilterProp="children"
            loading={priceListsLoading}
            disabled={!divisionForm.getFieldValue('division_code')}
            notFoundContent={
              priceListsLoading ? <Spin size="small" /> : 
              priceListsFromApi.length === 0 ? 'Please select a division first' : 'No price lists available'
            }
          >
            {priceListsFromApi.map((priceList) => (
              <Option 
                key={priceList.name || priceList.code} 
                value={priceList.name || priceList.code}
              >
                {priceList.name} ({priceList.code || priceList.name})
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item label="Salesman" name="salesman">
          <Select
            placeholder="Select salesman"
            showSearch
            optionFilterProp="children"
            loading={salesPersonsLoading}
            onSearch={handleSalesPersonSearch}
            filterOption={false}
            notFoundContent={salesPersonsLoading ? <Spin size="small" /> : 'No salesman found'}
          >
            {salesPersonsFromApi.map((salesPerson) => (
              <Option 
                key={salesPerson.name || salesPerson.id} 
                value={salesPerson.name}
              >
                {salesPerson.sales_person} {salesPerson.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item label="Sales Frequency" name="sales_frequency">
          <Select>
            <Option value="Ganjil">Ganjil</Option>
            <Option value="Genap">Genap</Option>
            <Option value="Ganjil dan Genap">Ganjil dan Genap</Option>
          </Select>
        </Form.Item>
      </Col>
    </Row>
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          label="Send to Principal"
          name="send_to_principal"
          valuePropName="checked"
        >
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Col>
    </Row>
  </Form>
</FormModal>

      {/* Item Modal */}
      <FormModal
        isOpen={isItemModalOpen}
        onClose={() => {
          setIsItemModalOpen(false);
          itemForm.resetFields();
          setEditingItemIndex(null);
        }}
        onSave={handleSaveItem}
        title={editingItemIndex !== null ? 'Edit Item' : 'Add Item'}
        saveButtonText={editingItemIndex !== null ? 'Update Item' : 'Add Item'}
        width={900}
        loading={false}
        isDark={isDark}
      >
        <Form form={itemForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Item"
                name="item_name"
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
                >
                  {itemsFromStore?.map((item: any) => (
                    <Option key={item.name} value={item.name}>
                      {item.name} ({item.item_code})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Item Code" name="item_code">
                <Input placeholder="Auto-filled" disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Total Quantity" name="quantity" tooltip="Auto-calculated from qty levels">
                <InputNumber placeholder="0" style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="UOM" name="uom">
                <Input placeholder="Auto-filled" disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Price List Rate"
                name="price_list_rate"
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber
                  placeholder="0"
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* UOM Level 3 */}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Qty Level 3" name="qty_lvl_3" tooltip="Tertiary unit">
                <Form.Item noStyle shouldUpdate>
                  {() => {
                    const hasUom = itemForm.getFieldValue('uom_lvl_3') && 
                                   itemForm.getFieldValue('conv_lvl_3') > 0;
                    return (
                      <InputNumber 
                        placeholder="0" 
                        min={0}
                        style={{ width: '100%' }}
                        onChange={(value) => handleQtyLevelChange(value, 3)}
                        disabled={!hasUom}
                      />
                    );
                  }}
                </Form.Item>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Conv Level 3" name="conv_lvl_3">
                <InputNumber placeholder="0" style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="UOM Level 3" name="uom_lvl_3">
                <Input placeholder="N/A if not available" disabled />
              </Form.Item>
            </Col>
          </Row>

          {/* UOM Level 2 */}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Qty Level 2" name="qty_lvl_2" tooltip="Secondary unit">
                <Form.Item noStyle shouldUpdate>
                  {() => {
                    const hasUom = itemForm.getFieldValue('uom_lvl_2') && 
                                   itemForm.getFieldValue('conv_lvl_2') > 0;
                    return (
                      <InputNumber 
                        placeholder="0" 
                        min={0}
                        style={{ width: '100%' }}
                        onChange={(value) => handleQtyLevelChange(value, 2)}
                        disabled={!hasUom}
                      />
                    );
                  }}
                </Form.Item>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Conv Level 2" name="conv_lvl_2">
                <InputNumber placeholder="0" style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="UOM Level 2" name="uom_lvl_2">
                <Input placeholder="N/A if not available" disabled />
              </Form.Item>
            </Col>
          </Row>

          {/* UOM Level 1 */}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Qty Level 1" name="qty_lvl_1" tooltip="Base unit">
                <InputNumber 
                  placeholder="0" 
                  min={0}
                  style={{ width: '100%' }}
                  onChange={(value) => handleQtyLevelChange(value, 1)}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Conv Level 1" name="conv_lvl_1">
                <InputNumber placeholder="1" style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="UOM Level 1" name="uom_lvl_1">
                <Input placeholder="Auto-filled" disabled />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Discount Percentage (%)" name="discount_percentage">
                <InputNumber placeholder="0" min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Discount Amount" name="discount_amount">
                <InputNumber 
                  placeholder="0" 
                  min={0}
                  style={{ width: '100%' }}
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Weight per Unit" name="weight_per_unit">
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Is Free Item" name="is_free_item" valuePropName="checked">
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModal>

      {/* Address Modal */}
      <FormModal
        isOpen={isAddressModalOpen}
        onClose={() => {
          setIsAddressModalOpen(false);
          addressForm.resetFields();
          setEditingAddressIndex(null);
        }}
        onSave={handleSaveAddress}
        title={editingAddressIndex !== null ? 'Edit Address' : 'Add Address'}
        saveButtonText={editingAddressIndex !== null ? 'Update' : 'Add'}
        width={800}
        loading={false}
        isDark={isDark}
      >
        <Form form={addressForm} layout="vertical">
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label="Address Line 1"
                name="address_line_1"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input.TextArea rows={2} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="Address Line 2" name="address_line_2">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="City/Town"
                name="citytown"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="County" name="county">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="State/Province"
                name="stateprovince"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Postal Code" name="postal_code">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Country" name="country" initialValue="Indonesia">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Address Type" name="address_type">
                <Select>
                  <Option value="Billing">Billing</Option>
                  <Option value="Shipping">Shipping</Option>
                  <Option value="Office">Office</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Billing Address"
                name="set_as_billing_address"
                valuePropName="checked"
              >
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Shipping Address"
                name="set_as_shipping_address"
                valuePropName="checked"
              >
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModal>

      {/* Contact Modal */}
      <FormModal
        isOpen={isContactModalOpen}
        onClose={() => {
          setIsContactModalOpen(false);
          contactForm.resetFields();
          setEditingContactIndex(null);
        }}
        onSave={handleSaveContact}
        title={editingContactIndex !== null ? 'Edit Contact' : 'Add Contact'}
        saveButtonText={editingContactIndex !== null ? 'Update' : 'Add'}
        width={600}
        loading={false}
        isDark={isDark}
      >
        <Form form={contactForm} layout="vertical">
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label="Full Name"
                name="full_name"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Phone"
                name="phone"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Email"
                name="email_address"
                rules={[
                  { required: true, message: 'Required' },
                  { type: 'email', message: 'Invalid email' },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModal>
    </ConfigProvider>
  );
};

export default AddCustomerRegistrationPage;