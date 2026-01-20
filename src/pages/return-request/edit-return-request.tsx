// pages/return-request/EditReturnRequestPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Form, 
  Input, 
  Select, 
  DatePicker, 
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
  theme,
  Space,
  Button,
  Switch,
} from 'antd';
import type { MenuProps } from 'antd';
import { 
  ArrowLeft, 
  X, 
  Save,
  FileText,
  Package,
  DollarSign,
  Gift,
  CheckCircle,
} from 'lucide-react';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

// Redux
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { 
  fetchReturnRequestById, 
  updateReturnRequest, 
  submitReturnRequest,
  cancelReturnRequest  // ✅ TAMBAHKAN INI
} from '../../store/slices/returnRequestSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchItems, fetchItemByName } from '../../store/slices/itemSlice';
import { fetchCustomers, fetchCustomerByName } from '../../store/slices/customerSlice';
import { fetchSalesPersons } from '../../store/slices/salesPersonSlice';
import { getItemPriceRate } from '../../store/slices/itemPriceSlice';

// Components
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ActionDropdown from '../../components/ActionDropdown';
import FormModal from '../../components/FormModal';
import Modal from '../../components/Modal';
import { fetchComments, createComment } from '../../store/slices/commentSlice';
import type { Comment, CommentRequest } from '../../types/comment';

// Types
import { 
  type ReturnRequestRequest,
  type ReturnItem,
  type AppliedPromotion,
} from '../../types/returnRequest';
import type { Item } from '../../types/item';
import { MessageOutlined } from '@ant-design/icons';


const { Option } = Select;

const EditReturnRequestPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { id } = useParams<{ id: string }>();
  const [form] = Form.useForm();
  const [itemForm] = Form.useForm();
  const [promotionForm] = Form.useForm();

  // Redux State
  const { selectedReturnRequest, loading: returnRequestLoading } = useAppSelector((state) => state.returnRequest);
  const { branches, loading: branchesLoading } = useAppSelector((state) => state.branch);
  const { items: itemsFromStore, loading: itemsLoading } = useAppSelector((state) => state.item);
  const { customers, loading: customersLoading } = useAppSelector((state) => state.customer);
  const { rateLoading } = useAppSelector((state) => state.itemPrice);
  

  // Temporary mock data for warehouses
  const warehouses = [
    { name: 'GUDANG BAD STOCK CINANGKA - UDN' },
    { name: 'GUDANG UTAMA - UDN' },
    { name: 'GUDANG TRANSIT - UDN' },
  ];
  const warehousesLoading = false;

  // Theme
  const [isDark, setIsDark] = useState(false);

  // Loading States
  const [isSaving, setIsSaving] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Modal States
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false);

  // Editing Indexes
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editingPromotionIndex, setEditingPromotionIndex] = useState<number | null>(null);

  // Data Collections
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([]);
  const [appliedPromotions, setAppliedPromotions] = useState<AppliedPromotion[]>([]);

  // Search Values
  const [itemSearchValue, setItemSearchValue] = useState('');
  const [customerSearchValue, setCustomerSearchValue] = useState('');
  const [branchSearchValue, setBranchSearchValue] = useState('');
  const [promotionItemSearchValue, setPromotionItemSearchValue] = useState('');

  // Customer Divisions State
  const [customerDivisions, setCustomerDivisions] = useState<any[]>([]);

  // Promotion Applied On State
  const [promotionAppliedOn, setPromotionAppliedOn] = useState<string>('');

  // Selected Promotion Keys for bulk delete
  const [selectedPromotionKeys, setSelectedPromotionKeys] = useState<React.Key[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tambahkan setelah state lainnya (sekitar baris 80-90)
const [commentForm] = Form.useForm();
const [isAddingComment, setIsAddingComment] = useState(false);
const { comments, loading: commentsLoading } = useAppSelector((state) => state.comment);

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
    dispatch(fetchCustomers({ limit: 1000 }));
    dispatch(fetchSalesPersons({ limit: 1000 }));
    
    // Fetch return request data by ID
    if (id) {
      dispatch(fetchReturnRequestById(Number(id)));
    }
  }, [dispatch, id]);

  

  // ==================== POPULATE FORM WITH EXISTING DATA ====================
  useEffect(() => {
    if (selectedReturnRequest && !isDataLoaded) {
      console.log('📦 Loading return request data:', selectedReturnRequest);
      
      // Set form values - SESUAI INTERFACE
      form.setFieldsValue({
        transaction_date: selectedReturnRequest.transaction_date ? dayjs(selectedReturnRequest.transaction_date) : dayjs(),
        customer: selectedReturnRequest.customer,
        customer_name: selectedReturnRequest.customer_name || '',
        target_warehouse: selectedReturnRequest.target_warehouse || '',
        division: selectedReturnRequest.division,
        salesman: selectedReturnRequest.salesman || '',
        salesman_name: selectedReturnRequest.salesman_name || '',
        branch: selectedReturnRequest.branch,
        branch_code: selectedReturnRequest.branch_code || '',
        sales_tax: selectedReturnRequest.sales_tax || 'UDN PPN 12%',
        price_list: selectedReturnRequest.price_list || 'Standard SellingLOI',
        sfa_reference_number: selectedReturnRequest.sfa_reference_number || '',
        workflow_state: selectedReturnRequest.workflow_state || '',
        docstatus: selectedReturnRequest.docstatus_id || 0,
        name: selectedReturnRequest.name || '',
        principal_reference_id: selectedReturnRequest.principal_reference_id || '',

      });

      // Load customer divisions if customer exists
      if (selectedReturnRequest.customer) {
        loadCustomerDivisions(selectedReturnRequest.customer);
      }

      // Set return items - MENGGUNAKAN 'items' DARI INTERFACE
      if (selectedReturnRequest.items && Array.isArray(selectedReturnRequest.items)) {
        setReturnItems(selectedReturnRequest.items);
      }

      // Set applied promotions - MENGGUNAKAN 'promotions' DARI INTERFACE
      if (selectedReturnRequest.promotions && Array.isArray(selectedReturnRequest.promotions)) {
        setAppliedPromotions(selectedReturnRequest.promotions);
      }

      setIsDataLoaded(true);
      message.success('Return request data loaded successfully');
    }
  }, [selectedReturnRequest, form, isDataLoaded]);

  // ==================== FETCH COMMENTS ====================
// Tambahkan setelah useEffect untuk populate form (sekitar baris 180)
useEffect(() => {
  if (selectedReturnRequest?.name) {
    dispatch(fetchComments({
      entity_type: 'Return Request',  // ✅ BERBEDA DARI QUOTATION
      entity_ref: selectedReturnRequest.name,
    }));
  }
}, [selectedReturnRequest?.name, dispatch]);

  // ==================== LOAD CUSTOMER DIVISIONS ====================
  const loadCustomerDivisions = async (customerRef: string) => {
    try {
      const customerDetail = await dispatch(fetchCustomerByName(customerRef)).unwrap();
      if (customerDetail) {
        let divisions = customerDetail.divisions;
        if (typeof divisions === "string") {
          try { divisions = JSON.parse(divisions); } catch (e) { divisions = []; }
        }
        setCustomerDivisions(Array.isArray(divisions) ? divisions : []);
      }
    } catch (error: any) {
      console.error("Error loading customer divisions:", error);
      setCustomerDivisions([]);
    }
  };

  // ==================== CALCULATE TOTALS ====================
  const calculateTotals = () => {
    const totalQuantity = returnItems.reduce((sum, item) => sum + (item.approved_qty || 0), 0);
    const totalAmount = returnItems.reduce((sum, item) => 
      sum + ((item.approved_qty || 0) * (item.price_after_discount || 0)), 0
    );
    const promotionDiscount = appliedPromotions.reduce((sum, promo) => 
      sum + (promo.discount_amount || 0), 0
    );
    const amountAfterPromotion = totalAmount - promotionDiscount;
    const taxRate = 12;
    const totalTaxes = (amountAfterPromotion * taxRate) / 100;
    const grandTotal = amountAfterPromotion + totalTaxes;
    return { totalQuantity, totalAmount: amountAfterPromotion, totalTaxes, grandTotal, promotionDiscount };
  };

  const totals = calculateTotals();

  // ==================== HANDLERS ====================
  const handleBack = () => {
  navigate('/dashboard/return-request/return-request-list');
};
const handleCancel = async () => {
  console.log("🔴 Cancel function called!");
  try {
    // Step 1: Validate ID
    console.log("1️⃣ Validating ID...");
    if (!id) {
      console.log("❌ STOP: No ID");
      message.error('Return Request ID is required');
      return;
    }
    console.log(`✅ ID validation SUCCESS! ID: ${id}`);

    setIsSubmitting(true);

    // Step 2: Cancel the return request
    console.log("2️⃣ Cancelling return request...");
    message.loading({ content: 'Cancelling return request...', key: 'cancel' });
    
    await dispatch(cancelReturnRequest(Number(id))).unwrap();
    
    console.log("✅ Cancel SUCCESS!");

    message.success({ 
      content: 'Return request cancelled successfully!', 
      key: 'cancel',
      duration: 2
    });

    // Show success modal
    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Return Request Cancelled Successfully',
      message: `Return request #${id} has been cancelled successfully.`,
    });

  } catch (err: any) {
    console.error('❌ Cancel error:', err);
    
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Cancel Failed',
      message: 'Failed to cancel return request.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during cancel.',
    });
    
    message.error({ 
      content: err?.message || 'Failed to cancel return request',
      key: 'cancel',
      duration: 3
    });
  } finally {
    setIsSubmitting(false);
    console.log("🏁 Cancel process finished");
  }
};

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success' && modalConfig.title.includes('Submitted')|| modalConfig.title.includes('Cancelled')) {
      setTimeout(() => {
        window.location.reload();
      }, 300);
    }
  };

  // ==================== SEARCH HANDLERS ====================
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

  // ==================== CUSTOMER CHANGE HANDLER ====================
  const handleCustomerChange = async (customerRef: string) => {
    try {
      message.loading({ content: 'Loading customer details...', key: 'customerLoad' });
      const customerDetail = await dispatch(fetchCustomerByName(customerRef)).unwrap();
      if (customerDetail) {
        form.setFieldsValue({ customer_name: customerDetail.customer });
        let divisions = customerDetail.divisions;
        if (typeof divisions === "string") {
          try { divisions = JSON.parse(divisions); } catch (e) { divisions = []; }
        }
        setCustomerDivisions(Array.isArray(divisions) ? divisions : []);
        form.setFieldsValue({ division: undefined, salesman: undefined, price_list: undefined });
        message.success({ content: `Customer loaded with ${Array.isArray(divisions) ? divisions.length : 0} division(s)`, key: 'customerLoad', duration: 2 });
      }
    } catch (error: any) {
      message.error({ content: error?.message || "Failed to load customer details", key: 'customerLoad' });
      setCustomerDivisions([]);
    }
  };

 // ==================== SUBMIT HANDLER ====================
const handleSubmit = async () => {
  console.log("🚀 Submit function called!");
  try {
    // Step 1: Validate ID
    console.log("1️⃣ Validating ID...");
    if (!id) {
      console.log("❌ STOP: No ID");
      message.error('Return Request ID is required');
      return;
    }
    console.log(`✅ ID validation SUCCESS! ID: ${id}`);

    // Step 2: Validate items
    console.log("2️⃣ Validating items...");
    if (!returnItems || returnItems.length === 0) {
      console.log("❌ STOP: No items");
      message.error('Please add at least one item before submitting');
      return;
    }
    console.log(`✅ Items validation SUCCESS! Total: ${returnItems.length}`);

    setIsSubmitting(true);

    // Step 3: Submit (hanya ID)
    console.log("3️⃣ Submitting return request...");
    message.loading({ content: 'Submitting return request...', key: 'submit' });
    
    await dispatch(submitReturnRequest(Number(id))).unwrap();
    
    console.log("✅ Submit SUCCESS!");

    message.success({ 
      content: 'Return request submitted successfully!', 
      key: 'submit',
      duration: 2
    });

    // Show success modal
    setModalConfig({
      isOpen: true,
      type: 'success',
      title: 'Return Request Submitted Successfully',
      message: `Return request #${id} has been submitted successfully.`,
    });

  } catch (err: any) {
    console.error('❌ Submit error:', err);
    
    const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

    setModalConfig({
      isOpen: true,
      type: 'error',
      title: backendError?.message || 'Submit Failed',
      message: 'Failed to submit return request.',
      error: backendError?.error || err?.message || 'Unexpected error occurred during submit.',
    });
    
    message.error({ 
      content: err?.message || 'Failed to submit return request',
      key: 'submit',
      duration: 3
    });
  } finally {
    setIsSubmitting(false);
    console.log("🏁 Submit process finished");
  }
};

  // ==================== DIVISION CHANGE HANDLER ====================
  const handleDivisionChange = (divisionRef: string) => {
    const customerDivision = customerDivisions.find((d: any) => d.division_ref === divisionRef);
    if (customerDivision) {
      form.setFieldsValue({
        division: divisionRef,
        salesman: customerDivision.sales_person_ref || '',
        price_list: customerDivision.price_list_ref || '',
      });
      message.success("Division, salesman, and price list auto-filled from customer data");
    }
  };

  // ==================== BRANCH CHANGE HANDLER ====================
  const handleBranchChange = (branchName: string) => {
    const branch = branches?.find((b: any) => b.name === branchName);
    if (branch) {
      form.setFieldsValue({ branch_code: branch.code, branch: branchName });
    }
  };

  // ==================== UPDATE HANDLER ====================
  const handleUpdate = async () => {
    try {
      const values = await form.validateFields();
      
      if (!returnItems || returnItems.length === 0) {
        message.error('Please add at least one item before saving');
        return;
      }

      setIsSaving(true);
      
      // Prepare payload - SESUAI INTERFACE ReturnRequestRequest
      const payload: Partial<ReturnRequestRequest> = {
        transaction_date: values.transaction_date 
          ? dayjs(values.transaction_date).format('YYYY-MM-DD') 
          : dayjs().format('YYYY-MM-DD'),
        customer: values.customer,
        customer_name: values.customer_name,
        target_warehouse: values.target_warehouse,
        salesman: values.salesman,
        branch: values.branch,
        branch_code: values.branch_code,
        division: values.division,
        sales_tax: values.sales_tax || 'UDN PPN 12%',
        price_list: values.price_list || 'Standard SellingLOI',
        return_items: returnItems,  // Tetap gunakan return_items untuk request
        applied_promotions: appliedPromotions,  // Tetap gunakan applied_promotions untuk request
        name: selectedReturnRequest?.name || '',
        principal_reference_id: values.principal_reference_id || '',
      };
      
      await dispatch(updateReturnRequest({ id: Number(id), data: payload })).unwrap();
      
      setModalConfig({ 
        isOpen: true, 
        type: 'success', 
        title: 'Return Request Updated', 
        message: 'Return request has been updated successfully.', 
        payload: JSON.stringify(payload, null, 2) 
      });
      
      message.success('Return request updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
      
      setModalConfig({ 
        isOpen: true, 
        type: 'error', 
        title: backendError?.message || 'Update Failed', 
        message: 'Failed to update return request.', 
        error: backendError?.error || err?.message || 'Unexpected error occurred' 
      });
      
      message.error(err?.message || 'Failed to update return request');
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== ITEM SEARCH HANDLERS ====================
  const handleItemSearch = (value: string) => {
    setItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 100 }));
    }
  };

  // ==================== ITEM HANDLERS ====================
  const handleOpenItemModal = (index?: number) => {
    if (index !== undefined) {
      setEditingItemIndex(index);
      itemForm.setFieldsValue(returnItems[index]);
    } else {
      setEditingItemIndex(null);
      itemForm.resetFields();
      itemForm.setFieldsValue({
        requested_qty: 0, approved_qty: 0, rate: 0, price_list_rate: 0, price_after_discount: 0,
        discount_percentage: 0, discount_amount: 0, qty_lvl_1: 0, qty_lvl_2: 0, qty_lvl_3: 0,
        conv_lvl_1: 1, conv_lvl_2: 0, conv_lvl_3: 0, uom_lvl_1: '', uom_lvl_2: null, uom_lvl_3: null, is_free_item: 0,
      });
    }
    setIsItemModalOpen(true);
    setItemSearchValue('');
    dispatch(fetchItems({ limit: 10 }));
  };

  // Auto-populate UOM levels from API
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
          item_group: item.item_group, 
          division: item.division || '',  // TAMBAHKAN DIVISION DARI ITEM
          uom: item.stock_uom,
          weight_per_unit: item.weight_per_unit, 
          weight_uom: item.weight_uom,
          uom_lvl_1, 
          conv_lvl_1, 
          qty_lvl_1: 0, 
          uom_lvl_2, 
          conv_lvl_2, 
          qty_lvl_2: 0, 
          uom_lvl_3, 
          conv_lvl_3, 
          qty_lvl_3: 0,
        });
        
        setTimeout(() => { 
          handleAutoFillRate(); 
        }, 300);
      }
    } catch (error: any) {
      message.error({ content: error?.message || 'Failed to load item details', key: 'itemLoad', duration: 3 });
    }
  };

  // AUTO-FILL PRICE LIST RATE
  const handleAutoFillRate = async () => {
    try {
      const price_list = form.getFieldValue("price_list");
      const item_ref = itemForm.getFieldValue("item_code");
      const uom = itemForm.getFieldValue("uom");
      const transaction_date = form.getFieldValue("transaction_date");
      
      if (!price_list) { 
        message.warning("Please select/enter Price List in main form first"); 
        return; 
      }
      if (!item_ref) { 
        message.warning("Please select Item first"); 
        return; 
      }
      if (!uom) { 
        message.warning("UOM not available"); 
        return; 
      }
      if (!transaction_date) { 
        message.warning("Please select Transaction Date in main form first"); 
        return; 
      }
      
      const as_of = dayjs(transaction_date).format("YYYY-MM-DD");
      
      message.loading({ content: "Fetching price...", key: "rateLoad" });
      const result = await dispatch(getItemPriceRate({ price_list, item_ref, uom, as_of })).unwrap();
      
      if (result.rate) {
        itemForm.setFieldsValue({ 
          price_list_rate: result.rate, 
          rate: result.rate, 
          price_after_discount: result.rate 
        });
        message.success({ 
          content: `Price auto-filled: Rp ${result.rate.toLocaleString("id-ID")}`, 
          key: "rateLoad", 
          duration: 3 
        });
      }
    } catch (error: any) {
      message.error({ 
        content: error?.message || "Failed to fetch price. Please enter manually.", 
        key: "rateLoad", 
        duration: 3 
      });
    }
  };

  // Handle Qty Level Change
  const handleQtyLevelChange = (value: number | null, level: number) => {
    if (value === null || value === undefined) value = 0;
    
    const conv_lvl_1 = itemForm.getFieldValue('conv_lvl_1') || 1;
    const conv_lvl_2 = itemForm.getFieldValue('conv_lvl_2') || 0;
    const conv_lvl_3 = itemForm.getFieldValue('conv_lvl_3') || 0;
    const uom_lvl_2 = itemForm.getFieldValue('uom_lvl_2');
    const uom_lvl_3 = itemForm.getFieldValue('uom_lvl_3');
    
    if (level === 2 && (!uom_lvl_2 || conv_lvl_2 <= 0)) { 
      message.warning('Level 2 not available'); 
      itemForm.setFieldsValue({ qty_lvl_2: 0 }); 
      return; 
    }
    if (level === 3 && (!uom_lvl_3 || conv_lvl_3 <= 0)) { 
      message.warning('Level 3 not available'); 
      itemForm.setFieldsValue({ qty_lvl_3: 0 }); 
      return; 
    }
    
    let qty_lvl_1 = level === 1 ? value : itemForm.getFieldValue('qty_lvl_1') || 0;
    let qty_lvl_2 = level === 2 ? value : itemForm.getFieldValue('qty_lvl_2') || 0;
    let qty_lvl_3 = level === 3 ? value : itemForm.getFieldValue('qty_lvl_3') || 0;
    
    const totalQuantity = (qty_lvl_1 * conv_lvl_1) + (qty_lvl_2 * conv_lvl_2) + (qty_lvl_3 * conv_lvl_3);
    
    itemForm.setFieldsValue({ 
      requested_qty: totalQuantity, 
      approved_qty: totalQuantity 
    });
  };

  const handleDiscountChange = () => {
    const priceListRate = itemForm.getFieldValue('price_list_rate') || 0;
    const discountPercentage = itemForm.getFieldValue('discount_percentage') || 0;
    const discountAmount = itemForm.getFieldValue('discount_amount') || 0;
    const totalDiscount = discountAmount + (priceListRate * discountPercentage / 100);
    const priceAfterDiscount = priceListRate - totalDiscount;
    
    itemForm.setFieldsValue({ 
      price_after_discount: priceAfterDiscount, 
      rate: priceAfterDiscount 
    });
  };

  // Handle save item with UOM calculations
  const handleSaveItem = async () => {
    try {
      const values = await itemForm.validateFields();
      
      const qty_lvl_1 = Number(values.qty_lvl_1) || 0;
      const qty_lvl_2 = Number(values.qty_lvl_2) || 0;
      const qty_lvl_3 = Number(values.qty_lvl_3) || 0;
      const conv_lvl_1 = Number(values.conv_lvl_1) || 1;
      const conv_lvl_2 = Number(values.conv_lvl_2) || 0;
      const conv_lvl_3 = Number(values.conv_lvl_3) || 0;
      const approvedQty = Number(values.approved_qty) || 0;
      const priceListRate = Number(values.price_list_rate) || 0;
      const discountPercentage = Number(values.discount_percentage) || 0;
      const discountAmount = Number(values.discount_amount) || 0;
      const totalDiscountAmount = discountAmount + (priceListRate * discountPercentage / 100);
      const priceAfterDiscount = priceListRate - totalDiscountAmount;
      const amount = approvedQty * priceAfterDiscount;
      
      let uomAndConversion = `${values.uom_lvl_1}:${conv_lvl_1}`;
      if (values.uom_lvl_2) uomAndConversion += `,${values.uom_lvl_2}:${conv_lvl_2}`;
      if (values.uom_lvl_3) uomAndConversion += `,${values.uom_lvl_3}:${conv_lvl_3}`;

      // SESUAI INTERFACE ReturnItem
      const itemData: ReturnItem = {
        id: values.id,
        name: values.item_code,  // Gunakan item_code sebagai name
        item_code: values.item_code, 
        item_name: values.item_name, 
        item_group: values.item_group,
        division: values.division || form.getFieldValue('division'),  // TAMBAHKAN DIVISION
        requested_qty: Number(values.requested_qty) || 0, 
        approved_qty: approvedQty, 
        uom: values.uom,
        rate: values.rate || 0, 
        price_list_rate: priceListRate, 
        price_after_discount: priceAfterDiscount,
        discount_percentage: discountPercentage, 
        discount_amount: discountAmount, 
        amount: amount,
        qty_lvl_1, 
        qty_lvl_2, 
        qty_lvl_3, 
        conv_lvl_1, 
        conv_lvl_2, 
        conv_lvl_3,
        uom_lvl_1: values.uom_lvl_1, 
        uom_lvl_2: values.uom_lvl_2 || null, 
        uom_lvl_3: values.uom_lvl_3 || null,
        uom_and_conversion: uomAndConversion, 
        is_free_item: values.is_free_item ? 1 : 0,
        weight_per_unit: values.weight_per_unit || 0, 
        weight_uom: values.weight_uom || '',
        item_hash_reference: values.item_hash_reference || `${values.item_code}-${Date.now()}`,
        salesman: values.salesman || form.getFieldValue('salesman'),  // TAMBAHKAN SALESMAN
      };

      if (editingItemIndex !== null) {
        const updated = [...returnItems]; 
        updated[editingItemIndex] = itemData; 
        setReturnItems(updated);
        message.success('Item updated successfully');
      } else {
        setReturnItems([...returnItems, itemData]);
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
    setReturnItems(returnItems.filter((_, i) => i !== index));
    message.success('Item deleted successfully');
  };

  // ==================== PROMOTION HANDLERS ====================
  const handleOpenPromotionModal = (index?: number) => {
    if (index !== undefined) {
      setEditingPromotionIndex(index);
      const promotion = appliedPromotions[index];
      promotionForm.setFieldsValue(promotion);
      setPromotionAppliedOn(promotion.applied_on || '');
    } else {
      setEditingPromotionIndex(null);
      promotionForm.resetFields();
      promotionForm.setFieldsValue({
        same_item: 0, 
        is_recursive: 0, 
        is_bundle_promotion: 0, 
        min_qty: 0, 
        max_qty: 0,
        min_amount: 0, 
        max_amount: 0, 
        rate: 0, 
        discount_percentage: 0, 
        discount_amount: 0,
        free_qty: 0, 
        multiple_of_qty: 0, 
        rate_or_discount: 'Discount Percentage',
      });
      setPromotionAppliedOn('');
    }
    setIsPromotionModalOpen(true);
  };

  const handlePromotionAppliedOnChange = (value: string) => {
    setPromotionAppliedOn(value);
    promotionForm.setFieldsValue({ item_ref: undefined });
    if (value === 'Item Code') dispatch(fetchItems({ limit: 10 }));
  };

  const handlePromotionItemSearch = (value: string) => {
    setPromotionItemSearchValue(value);
    if (value && value.length >= 2) {
      dispatch(fetchItems({ limit: 50, name: value }));
    } else if (!value) {
      dispatch(fetchItems({ limit: 10 }));
    }
  };

  const handleSavePromotion = async () => {
    try {
      const values = await promotionForm.validateFields();
      
      // SESUAI INTERFACE AppliedPromotion
      const promotionData: AppliedPromotion = {
        id: values.id,
        name: values.name, 
        promotion_name: values.promotional_scheme,
        promotional_scheme: values.promotional_scheme, 
        applied_on: values.applied_on,
        item_ref: values.item_ref, 
        item_group: values.item_group,
        price_or_product_discount: values.price_or_product_discount,
        min_qty: values.min_qty || 0, 
        max_qty: values.max_qty || 0, 
        uom: values.uom,
        min_amount: values.min_amount || 0, 
        max_amount: values.max_amount || 0,
        rate_or_discount: values.rate_or_discount || 'Discount Percentage',
        rate: values.rate || 0, 
        discount_percentage: values.discount_percentage || 0,
        discount_amount: values.discount_amount || 0, 
        free_qty: values.free_qty || 0,
        free_item: values.free_item || null,
        free_item_uom: values.free_item_uom || null,
        multiple_of_qty: values.multiple_of_qty || 0, 
        multiple_of_uom: values.multiple_of_uom || '',
        priority: values.priority, 
        currency: values.currency,
        return_item: values.return_item,
        customer: values.customer || null,
        customer_name: values.customer_name || null,
        customer_group: values.customer_group, 
        territory: values.territory,
        applicable_for: values.applicable_for, 
        promotion_expense_account: values.promotion_expense_account,
        same_item: values.same_item ? 1 : 0,
        allow_multiplication_for_price_discount: values.allow_multiplication_for_price_discount ? 1 : 0,
        allow_multiplication_for_product_discount: values.allow_multiplication_for_product_discount ? 1 : 0,
        calculate_on_previous_row: values.calculate_on_previous_row ? 1 : 0,
        is_auto_filled: values.is_auto_filled ? 1 : 0,
        is_recursive: values.is_recursive ? 1 : 0,
        is_bundle_promotion: values.is_bundle_promotion ? 1 : 0,
        compare_with_total_qty: values.compare_with_total_qty ? 1 : 0,
      };
      
      if (editingPromotionIndex !== null) {
        const updated = [...appliedPromotions]; 
        updated[editingPromotionIndex] = promotionData;
        setAppliedPromotions(updated); 
        message.success('Promotion updated successfully');
      } else {
        setAppliedPromotions([...appliedPromotions, promotionData]);
        message.success('Promotion added successfully');
      }
      
      setIsPromotionModalOpen(false); 
      promotionForm.resetFields(); 
      setEditingPromotionIndex(null); 
      setPromotionAppliedOn('');
    } catch (error) { 
      console.error('Validation error:', error); 
    }
  };

  const handleDeletePromotion = (index: number) => {
    setAppliedPromotions(appliedPromotions.filter((_, i) => i !== index));
    message.success('Promotion deleted successfully');
  };

  // ==================== COMMENT HANDLER ====================
// Tambahkan setelah handleDeletePromotion (sekitar baris 450)
const handleAddComment = async () => {
  try {
    const values = await commentForm.validateFields();
    
    const payload: CommentRequest = {
      comment_type: values.comment_type || 'Comment',
      comment_email: values.comment_email || '',
      entity_type: 'Return Request',  // ✅ BERBEDA DARI QUOTATION
      entity_ref: selectedReturnRequest?.name || '',
      content: values.content,
    };
    
    await dispatch(createComment(payload)).unwrap();
    
    message.success('Comment added successfully');
    commentForm.resetFields();
    setIsAddingComment(false);
    
    // Refresh comments
    dispatch(fetchComments({
      entity_type: 'Return Request',  // ✅ BERBEDA DARI QUOTATION
      entity_ref: selectedReturnRequest?.name || '',
    }));
  } catch (error: any) {
    message.error(error?.message || 'Failed to add comment');
  }
};

  // ==================== ACTION MENU ITEMS ====================
  const actionMenuItems: MenuProps['items'] = [
  {
    key: 'submit',
    label: selectedReturnRequest?.docstatus_id === 1 ? 'Submitted' : 'Submit Return Request',
    icon: <CheckCircle className="w-4 h-4" />,
    onClick: handleSubmit,
    disabled: isSaving || isSubmitting || selectedReturnRequest?.docstatus_id === 1 || selectedReturnRequest?.docstatus_id === 2, // Disable jika sudah submitted atau cancelled 
  },
  // ✅ TAMBAHKAN CANCEL MENU ITEM
  {
    key: 'cancel',
    label: 'Cancel Return Request',
    icon: <X className="w-4 h-4" />,
    onClick: handleCancel,  // Gunakan nama berbeda untuk handler
    disabled: isSaving || isSubmitting || selectedReturnRequest?.docstatus_id === 2 || selectedReturnRequest?.docstatus_id === 1,
    danger: true,
  },
];

  // ==================== TABLE COLUMNS ====================
  const itemColumns = [
    { title: 'Item Code', dataIndex: 'item_code', key: 'item_code', width: 120 },
    { title: 'Item Name', dataIndex: 'item_name', key: 'item_name', width: 150 },
    { title: 'Division', dataIndex: 'division', key: 'division', width: 100 },  // TAMBAHKAN KOLOM DIVISION
    { title: 'Qty Lvl 1', dataIndex: 'qty_lvl_1', key: 'qty_lvl_1', width: 80, align: 'right' as const },
    { title: 'Qty Lvl 2', dataIndex: 'qty_lvl_2', key: 'qty_lvl_2', width: 80, align: 'right' as const },
    { title: 'Qty Lvl 3', dataIndex: 'qty_lvl_3', key: 'qty_lvl_3', width: 80, align: 'right' as const },
    { title: 'Approved Qty', dataIndex: 'approved_qty', key: 'approved_qty', width: 100, align: 'right' as const },
    { title: 'UOM & Conv', dataIndex: 'uom_and_conversion', key: 'uom_and_conversion', width: 150 },
    { title: 'Price List Rate', dataIndex: 'price_list_rate', key: 'price_list_rate', width: 120, align: 'right' as const, render: (val: number) => `Rp ${(val || 0).toLocaleString('id-ID')}` },
    { title: 'Discount %', dataIndex: 'discount_percentage', key: 'discount_percentage', width: 90, align: 'right' as const, render: (val: number) => `${val || 0}%` },
    { title: 'Amount', key: 'amount', width: 120, align: 'right' as const, render: (_: any, record: ReturnItem) => `Rp ${((record.approved_qty || 0) * (record.price_after_discount || 0)).toLocaleString('id-ID')}` },
    { title: 'Actions', key: 'actions', width: 100, fixed: 'right' as const, render: (_: any, __: any, index: number) => (
      <Space>
        <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenItemModal(index)} size="small" />
        <Popconfirm title="Delete this item?" onConfirm={() => handleDeleteItem(index)} okText="Yes" cancelText="No">
          <Button type="text" danger icon={<DeleteOutlined />} size="small" />
        </Popconfirm>
      </Space>
    )},
  ];

  const promotionColumns = [
    { title: 'Promotional Scheme', dataIndex: 'promotional_scheme', key: 'promotional_scheme', width: 150 },
    { title: 'Applied On', dataIndex: 'applied_on', key: 'applied_on', width: 100 },
    { title: 'Item Ref', dataIndex: 'item_ref', key: 'item_ref', width: 120 },
    { title: 'Discount Type', dataIndex: 'rate_or_discount', key: 'rate_or_discount', width: 130 },
    { title: 'Discount %', dataIndex: 'discount_percentage', key: 'discount_percentage', width: 100, align: 'right' as const, render: (val: number) => `${val || 0}%` },
    { title: 'Free Qty', dataIndex: 'free_qty', key: 'free_qty', width: 80, align: 'right' as const },
    { title: 'Actions', key: 'actions', width: 100, fixed: 'right' as const, render: (_: any, __: any, index: number) => (
      <Space>
        <Button type="text" icon={<EditOutlined />} onClick={() => handleOpenPromotionModal(index)} size="small" />
        <Popconfirm title="Delete this promotion?" onConfirm={() => handleDeletePromotion(index)} okText="Yes" cancelText="No">
          <Button type="text" danger icon={<DeleteOutlined />} size="small" />
        </Popconfirm>
      </Space>
    )},
  ];

  // ==================== LOADING STATE ====================
  if (returnRequestLoading && !isDataLoaded) {
    return (
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />
        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--theme-bg-primary)' }}>
            <Spin size="large" tip="Loading return request data..." />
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
          colorBgLayout: '#0d1117' 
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
                      onClick={() => navigate('/dashboard/return-request/return-request-list')} 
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
                        Edit Return Request
                      </h1>
                      <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)' }}>
                        Update return request #{id}
                        {selectedReturnRequest?.docstatus_id === 1 && (
                          <span style={{
                            marginLeft: '8px',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: 'var(--theme-emerald-500)',
                            color: 'white',
                            fontSize: '12px',
                            fontWeight: 600
                          }}>
                            Submitted
                          </span>
                        )}
                        {selectedReturnRequest?.workflow_state && (
                          <span style={{
                            marginLeft: '8px',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: 'var(--theme-blue-100)',
                            color: 'var(--theme-blue-800)',
                            fontSize: '12px',
                            fontWeight: 600
                          }}>
                            {selectedReturnRequest.workflow_state}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button 
                      onClick={handleBack} 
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
                      <X className="w-4 h-4" /> Cancel
                    </button>

                    <ActionDropdown
                      showSaveButton={true}
                      onSave={handleUpdate}
                      saveButtonText="Save"
                      saveButtonDisabled={isSaving || isSubmitting || selectedReturnRequest?.docstatus_id === 1}
                      saveButtonLoading={isSaving}
                      showCancelButton={false}
                      items={actionMenuItems}
                      buttonText="More"
                      buttonType="default"
                      loading={isSaving || isSubmitting}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '4fr 1fr', gap: '24px', width: '100%', margin: '0 auto' }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    <Card title={<span><FileText className="w-5 h-5 inline mr-2" />Basic Information</span>} style={{ borderRadius: '12px' }}>
                    <Col span={8}>
                          <Form.Item label="Return Request Name" name="name" rules={[{ required: true, message: 'Required' }]}>
                            <Input placeholder="Auto-generated" disabled />
                          </Form.Item>
                        </Col>
                      <Row gutter={16}>
                        
                        
                        <Col span={8}>
                          <Form.Item label="Transaction Date" name="transaction_date" rules={[{ required: true, message: 'Required' }]}>
                            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item label="SFA Reference" name="sfa_reference_number">
                            <Input placeholder="Auto-generated" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item label="Customer" name="customer" rules={[{ required: true, message: 'Required' }]}>
                            <Select 
                              placeholder="Select customer" 
                              showSearch 
                              optionFilterProp="children" 
                              loading={customersLoading} 
                              onChange={handleCustomerChange} 
                              onSearch={handleCustomerSearch} 
                              filterOption={false}
                            >
                              {customers?.map((customer: any) => (
                                <Option key={customer.name} value={customer.name}>
                                  {customer.customer || customer.name}
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row><Row gutter={16}>
  <Col span={8}>
    <Form.Item label="Customer Name" name="customer_name">
      <Input placeholder="Auto-filled from selected customer" disabled />
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item label="Target Warehouse" name="target_warehouse" rules={[{ required: true, message: 'Required' }]}>
      <Select 
        placeholder="Select warehouse" 
        showSearch 
        optionFilterProp="children" 
        loading={warehousesLoading}
      >
        {warehouses?.map((warehouse: any) => (
          <Option key={warehouse.name} value={warehouse.name}>
            {warehouse.name}
          </Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item 
      label="Division" 
      name="division" 
      rules={[{ required: true, message: 'Required' }]} 
      tooltip={customerDivisions.length > 0 ? `${customerDivisions.length} division(s) available` : "Select customer first to load divisions"}
    >
      <Select 
        placeholder={form.getFieldValue("customer") ? "Select division from customer" : "Select customer first"} 
        showSearch 
        optionFilterProp="children" 
        onChange={handleDivisionChange} 
        disabled={!form.getFieldValue("customer")}
      >
        {customerDivisions.map((div: any, index: number) => (
          <Option key={`div-${index}`} value={div.division_ref}>
            {div.division_ref}
          </Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
</Row>

<Row gutter={16}>
  <Col span={8}>
    <Form.Item 
      label="Salesman" 
      name="salesman" 
      rules={[{ required: true, message: 'Required' }]} 
      tooltip="Auto-filled when division is selected"
    >
      <Input placeholder="Auto-filled from selected division" />
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item label="Salesman Name" name="salesman_name">
      <Input placeholder="Auto-filled salesman display name" />
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item label="Branch" name="branch" rules={[{ required: true, message: 'Required' }]}>
      <Select 
        placeholder="Select branch" 
        showSearch 
        optionFilterProp="children" 
        loading={branchesLoading} 
        onChange={handleBranchChange} 
        onSearch={handleBranchSearch} 
        filterOption={false}
      >
        {branches?.map((branch: any) => (
          <Option key={branch.name} value={branch.name}>
            {branch.name} ({branch.code})
          </Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
</Row>

<Row gutter={16}>
  <Col span={8}>
    <Form.Item label="Branch Code" name="branch_code" rules={[{ required: true, message: 'Required' }]}>
      <Input disabled placeholder="Auto-filled from selected branch" />
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item label="Sales Tax" name="sales_tax">
      <Input placeholder="Default: UDN PPN 12%" />
    </Form.Item>
  </Col>
  <Col span={8}>
    <Form.Item label="Price List" name="price_list" tooltip="Auto-filled when division is selected">
      <Input placeholder="Auto-filled from selected division" />
    </Form.Item>
  </Col>
</Row>
                      <Row gutter={16}>
                        <Col span={8}>
                         <Form.Item label="Document Status" name="docstatus">
  <Form.Item noStyle shouldUpdate>
    {({ getFieldValue }) => {
      const status = getFieldValue('docstatus');
      
      // Determine status details
      const getStatusConfig = (docstatus: number) => {
        switch(docstatus) {
          case 1:
            return {
              label: 'Submitted',
              color: 'emerald',
              bgColor: 'var(--theme-emerald-50, #ecfdf5)',
              textColor: 'var(--theme-emerald-900, #064e3b)',
              borderColor: 'var(--theme-emerald-500)',
              dotColor: 'var(--theme-emerald-500)'
            };
          case 2:
            return {
              label: 'Cancelled',
              color: 'red',
              bgColor: 'var(--theme-red-50, #fef2f2)',
              textColor: 'var(--theme-red-900, #7f1d1d)',
              borderColor: 'var(--theme-red-500)',
              dotColor: 'var(--theme-red-500)'
            };
          default: // 0
            return {
              label: 'Draft',
              color: 'yellow',
              bgColor: 'var(--theme-bg-tertiary)',
              textColor: 'var(--theme-text-primary)',
              borderColor: 'var(--theme-yellow-500)',
              dotColor: 'var(--theme-yellow-500)'
            };
        }
      };
      
      const config = getStatusConfig(status);
      
      return (
        <div style={{ 
          padding: '8px 12px',
          borderRadius: '6px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: config.bgColor,
          color: config.textColor,
          border: `2px solid ${config.borderColor}`,
          fontWeight: 600,
          fontSize: '14px'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: config.dotColor
          }} />
          {config.label}
        </div>
      );
    }}
  </Form.Item>
</Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item label="Workflow State" name="workflow_state">
                            <Input placeholder="Current workflow state" disabled />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>

                  {/* Return Items */}
                  <Card 
                    title={<span><Package className="w-5 h-5 inline mr-2" />Return Items ({returnItems.length})</span>} 
                    style={{ borderRadius: '12px' }} 
                    extra={
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />} 
                        onClick={() => handleOpenItemModal()}
                        disabled={selectedReturnRequest?.docstatus_id === 1}
                      >
                        Add Item
                      </Button>
                    }
                  >
                    <Table 
                      columns={itemColumns} 
                      dataSource={returnItems} 
                      rowKey={(_, index) => String(index)} 
                      pagination={false} 
                      scroll={{ x: 1500 }} 
                      size="small" 
                      locale={{ emptyText: 'No items added yet. Click "Add Item" to create one.' }} 
                    />
                  </Card>

                  {/* Applied Promotions */}
                  <Card 
                    title={<span><Gift className="w-5 h-5 inline mr-2" />Applied Promotions ({appliedPromotions.length})</span>} 
                    style={{ borderRadius: '12px' }} 
                    extra={
                      <Space>
                        {selectedPromotionKeys.length > 0 && (
                          <Popconfirm 
                            title={`Delete ${selectedPromotionKeys.length} promotion(s)?`} 
                            onConfirm={() => { 
                              const indices = selectedPromotionKeys.map((key) => Number(key)); 
                              setAppliedPromotions(appliedPromotions.filter((_, i) => !indices.includes(i))); 
                              setSelectedPromotionKeys([]); 
                              message.success(`${indices.length} promotion(s) deleted`); 
                            }} 
                            okText="Yes" 
                            cancelText="No"
                          >
                            <Button danger icon={<DeleteOutlined />}>
                              Delete Selected ({selectedPromotionKeys.length})
                            </Button>
                          </Popconfirm>
                        )}
                        <Button 
                          type="primary" 
                          icon={<PlusOutlined />} 
                          onClick={() => handleOpenPromotionModal()}
                          disabled={selectedReturnRequest?.docstatus_id === 1}
                        >
                          Add Promotion
                        </Button>
                      </Space>
                    }
                  >
                    <Table 
                      columns={promotionColumns} 
                      dataSource={appliedPromotions} 
                      rowKey={(_, index) => String(index)} 
                      pagination={false} 
                      scroll={{ x: 900 }} 
                      size="small" 
                      locale={{ emptyText: 'No promotions added yet.' }} 
                      rowSelection={{ 
                        selectedRowKeys: selectedPromotionKeys, 
                        onChange: (selectedKeys: React.Key[]) => setSelectedPromotionKeys(selectedKeys) 
                      }} 
                    />
                  </Card>
                  

                  {/* Summary Card */}
                  <Card title={<span><DollarSign className="w-5 h-5 inline mr-2" />Summary</span>} style={{ borderRadius: '12px' }}>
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
                  {/* Activity Section - TAMBAHKAN SEBELUM SUMMARY CARD (sekitar baris 850) */}
<Card 
  title={
    <span>
      <MessageOutlined className="w-5 h-5 inline mr-2" />
      Activity
    </span>
  }
  style={{ borderRadius: '12px' }}
  extra={
    <Button 
      type="primary" 
      icon={<PlusOutlined />} 
      onClick={() => setIsAddingComment(true)}
      disabled={selectedReturnRequest?.docstatus_id === 1}
    >
      Add Comment
    </Button>
  }
>
  {/* Add Comment Form */}
  {isAddingComment && (
    <div style={{ 
      marginBottom: '16px', 
      padding: '16px', 
      background: 'var(--theme-bg-tertiary)',
      borderRadius: '8px'
    }}>
      <Form form={commentForm} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Comment Type"
              name="comment_type"
              initialValue="Comment"
            >
              <Select placeholder="Select type">
                <Select.Option value="Comment">Comment</Select.Option>
                <Select.Option value="Info">Info</Select.Option>
                <Select.Option value="Warning">Warning</Select.Option>
                <Select.Option value="Note">Note</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Email (Optional)"
              name="comment_email"
            >
              <Input placeholder="Enter email" type="email" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          label="Comment"
          name="content"
          rules={[{ required: true, message: 'Please enter comment!' }]}
        >
          <Input.TextArea 
            rows={4} 
            placeholder="Write your comment here..."
          />
        </Form.Item>
        <Space>
          <Button type="primary" onClick={handleAddComment}>
            Submit Comment
          </Button>
          <Button onClick={() => {
            setIsAddingComment(false);
            commentForm.resetFields();
          }}>
            Cancel
          </Button>
        </Space>
      </Form>
    </div>
  )}

  {/* Comments List */}
  <Spin spinning={commentsLoading}>
    {comments && comments.length > 0 ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {comments.map((comment: Comment) => (
          <div 
            key={comment.id}
            style={{
              padding: '12px',
              background: 'var(--theme-bg-tertiary)',
              borderRadius: '8px',
              borderLeft: `3px solid ${
                comment.comment_type === 'Warning' ? '#faad14' :
                comment.comment_type === 'Info' ? '#1890ff' :
                comment.comment_type === 'Note' ? '#52c41a' :
                '#8b949e'
              }`
            }}
          >
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '8px'
            }}>
              <Space>
                <span style={{ 
                  fontWeight: 600,
                  color: 'var(--theme-text-primary)'
                }}>
                  {comment.created_by || 'Unknown User'}
                </span>
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  background: comment.comment_type === 'Warning' ? '#fff7e6' :
                             comment.comment_type === 'Info' ? '#e6f7ff' :
                             comment.comment_type === 'Note' ? '#f6ffed' :
                             'var(--theme-bg-secondary)',
                  color: comment.comment_type === 'Warning' ? '#faad14' :
                         comment.comment_type === 'Info' ? '#1890ff' :
                         comment.comment_type === 'Note' ? '#52c41a' :
                         'var(--theme-text-secondary)'
                }}>
                  {comment.comment_type}
                </span>
              </Space>
              <span style={{ 
                fontSize: '12px',
                color: 'var(--theme-text-secondary)'
              }}>
                {new Date(comment.created_at).toLocaleString()}
              </span>
            </div>
            <div style={{ 
              color: 'var(--theme-text-primary)',
              whiteSpace: 'pre-wrap'
            }}>
              {comment.content}
            </div>
            {comment.comment_email && (
              <div style={{ 
                marginTop: '8px',
                fontSize: '12px',
                color: 'var(--theme-text-secondary)'
              }}>
                📧 {comment.comment_email}
              </div>
            )}
          </div>
        ))}
      </div>
    ) : (
      <div style={{ 
        textAlign: 'center',
        padding: '24px',
        color: 'var(--theme-text-secondary)'
      }}>
        No activity yet. Be the first to comment!
      </div>
    )}
  </Spin>
</Card>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ 
                      fontSize: '14px', 
                      fontWeight: 600, 
                      color: 'var(--theme-text-primary)', 
                      marginBottom: '16px' 
                    }}>
                      Quick Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Total Quantity</span>} 
                      value={Math.round(totals.totalQuantity)} 
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }} 
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Promotion Discount</span>} 
                      value={Math.round(totals.promotionDiscount)} 
                      prefix="Rp" 
                      valueStyle={{ color: 'var(--theme-orange-500)', fontSize: '14px' }} 
                      style={{ marginTop: '12px' }} 
                      formatter={(value) => `${Number(value).toLocaleString('id-ID')}`} 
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
                  
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ 
                      fontSize: '14px', 
                      fontWeight: 600, 
                      color: 'var(--theme-text-primary)', 
                      marginBottom: '16px' 
                    }}>
                      Details
                    </h3>
                    <div style={{ 
                      fontSize: '12px', 
                      color: 'var(--theme-text-secondary)', 
                      lineHeight: '1.8' 
                    }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>ID:</strong> {id}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Items:</strong> {returnItems.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Promotions:</strong> {appliedPromotions.length}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Customer:</strong> {form.getFieldValue('customer') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Division:</strong> {form.getFieldValue('division') || 'Not selected'}
                      </div>
                      <div>
                        <strong>Salesman:</strong> {form.getFieldValue('salesman') || 'Not selected'}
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

      {/* Item Modal */}
      <FormModal 
        isOpen={isItemModalOpen} 
        onClose={() => { 
          setIsItemModalOpen(false); 
          itemForm.resetFields(); 
          setEditingItemIndex(null); 
        }} 
        onSave={handleSaveItem} 
        title={editingItemIndex !== null ? 'Edit Return Item' : 'Add Return Item'} 
        saveButtonText={editingItemIndex !== null ? 'Update Item' : 'Add Item'} 
        width={900} 
        loading={false} 
        isDark={isDark}
      >
        <Form form={itemForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Item" name="item_name" rules={[{ required: true, message: 'Please select item!' }]}>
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
                  {itemsFromStore?.map((item: Item) => (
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
              <Form.Item label="Item Group" name="item_group">
                <Input placeholder="Auto-filled" disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Division" name="division">
                <Input placeholder="Auto-filled" disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="UOM" name="uom">
                <Input placeholder="Auto-filled" disabled />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Requested Qty" name="requested_qty" tooltip="Auto-calculated">
                <InputNumber placeholder="0" style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Approved Qty" name="approved_qty">
                <InputNumber placeholder="0" style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item 
                label="Price List Rate" 
                name="price_list_rate" 
                rules={[{ required: true, message: 'Required' }]} 
                tooltip="Auto-filled based on price list, item, UOM, and date"
              >
                <InputNumber 
                  placeholder="Auto-filled" 
                  style={{ width: '100%' }} 
                  min={0} 
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} 
                  parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")} 
                  addonAfter={
                    <Button 
                      type="text" 
                      onClick={handleAutoFillRate} 
                      loading={rateLoading} 
                      icon={<ReloadOutlined />} 
                      style={{ border: 'none', background: 'transparent', padding: '0 8px' }}
                    >
                      Auto
                    </Button>
                  } 
                />
              </Form.Item>
            </Col>
          </Row>
          
          {/* UOM LEVEL 3 */}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Qty Level 3" name="qty_lvl_3" tooltip="Tertiary unit">
                <Form.Item shouldUpdate={(prev, cur) => prev.uom_lvl_3 !== cur.uom_lvl_3}>
                  {() => {
                    const has3 = itemForm.getFieldValue('uom_lvl_3') && itemForm.getFieldValue('uom_lvl_3') !== null;
                    return (
                      <InputNumber 
                        placeholder="0" 
                        min={0} 
                        style={{ width: '100%' }} 
                        onChange={(v) => handleQtyLevelChange(v, 3)} 
                        disabled={!has3} 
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
                <Input placeholder="N/A" disabled />
              </Form.Item>
            </Col>
          </Row>
          
          {/* UOM LEVEL 2 */}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Qty Level 2" name="qty_lvl_2" tooltip="Secondary unit">
                <Form.Item shouldUpdate={(prev, cur) => prev.uom_lvl_2 !== cur.uom_lvl_2}>
                  {() => {
                    const has2 = itemForm.getFieldValue('uom_lvl_2') && itemForm.getFieldValue('uom_lvl_2') !== null;
                    return (
                      <InputNumber 
                        placeholder="0" 
                        min={0} 
                        style={{ width: '100%' }} 
                        onChange={(v) => handleQtyLevelChange(v, 2)} 
                        disabled={!has2} 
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
                <Input placeholder="N/A" disabled />
              </Form.Item>
            </Col>
          </Row>
          
          {/* UOM LEVEL 1 */}
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item 
                label="Qty Level 1" 
                name="qty_lvl_1" 
                tooltip="Base unit" 
                rules={[{ 
                  validator: async (_, v) => { 
                    const q2 = itemForm.getFieldValue('qty_lvl_2') || 0; 
                    const q3 = itemForm.getFieldValue('qty_lvl_3') || 0; 
                    if (!v && !q2 && !q3) {
                      return Promise.reject('Enter qty in at least one level'); 
                    }
                    return Promise.resolve(); 
                  }
                }]}
              >
                <InputNumber 
                  placeholder="0" 
                  min={0} 
                  style={{ width: '100%' }} 
                  onChange={(v) => handleQtyLevelChange(v, 1)} 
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
              <Form.Item label="Discount %" name="discount_percentage">
                <InputNumber 
                  placeholder="0" 
                  min={0} 
                  max={100} 
                  style={{ width: '100%' }} 
                  onChange={handleDiscountChange} 
                />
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
                  onChange={handleDiscountChange} 
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Rate" name="rate">
                <InputNumber 
                  placeholder="0" 
                  style={{ width: '100%' }} 
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} 
                  parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")} 
                  disabled 
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Price After Discount" name="price_after_discount">
                <InputNumber 
                  placeholder="0" 
                  style={{ width: '100%' }} 
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} 
                  parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")} 
                  disabled 
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Is Free Item" name="is_free_item" valuePropName="checked">
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Weight per Unit" name="weight_per_unit">
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModal>

      {/* Promotion Modal */}
      <FormModal 
        isOpen={isPromotionModalOpen} 
        onClose={() => { 
          setIsPromotionModalOpen(false); 
          promotionForm.resetFields(); 
          setEditingPromotionIndex(null); 
          setPromotionAppliedOn(''); 
        }} 
        onSave={handleSavePromotion} 
        title={editingPromotionIndex !== null ? 'Edit Promotion' : 'Add Promotion'} 
        saveButtonText={editingPromotionIndex !== null ? 'Update Promotion' : 'Add Promotion'} 
        width={900} 
        loading={false} 
        isDark={isDark}
      >
        <Form form={promotionForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Promotional Scheme" name="promotional_scheme" rules={[{ required: true, message: 'Required' }]}>
                <Input placeholder="Enter promotional scheme" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Promotion Name" name="name" rules={[{ required: true, message: 'Required' }]}>
                <Input placeholder="Enter promotion name" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Applied On" name="applied_on" rules={[{ required: true, message: 'Required' }]}>
                <Select placeholder="Select" onChange={handlePromotionAppliedOnChange}>
                  <Option value="Transaction">Transaction</Option>
                  <Option value="Item Code">Item Code</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                label="Item Ref" 
                name="item_ref" 
                rules={[{ required: promotionAppliedOn === 'Item Code', message: 'Required' }]}
              >
                {promotionAppliedOn === 'Item Code' ? (
                  <Select 
                    placeholder="Select item" 
                    showSearch 
                    optionFilterProp="children" 
                    loading={itemsLoading} 
                    onSearch={handlePromotionItemSearch} 
                    filterOption={false} 
                    notFoundContent={itemsLoading ? <Spin size="small" /> : 'No items'} 
                    disabled={promotionAppliedOn !== 'Item Code'}
                  >
                    {itemsFromStore?.map((item: Item) => (
                      <Option key={item.item_code} value={item.item_code}>
                        {item.name} ({item.item_code})
                      </Option>
                    ))}
                  </Select>
                ) : (
                  <Input placeholder="Enter Item Code" disabled={promotionAppliedOn === 'Transaction'} />
                )}
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Item Group" name="item_group">
                <Input placeholder="Enter item group" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Price or Product Discount" name="price_or_product_discount" rules={[{ required: true, message: 'Required' }]}>
                <Select placeholder="Select">
                  <Option value="Price">Price</Option>
                  <Option value="Product">Product</Option>
                  <Option value="Price Discount">Price Discount</Option>
                  <Option value="Product Discount">Product Discount</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Min Quantity" name="min_qty" rules={[{ required: true, message: 'Required' }]}>
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Max Quantity" name="max_qty">
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="UOM" name="uom">
                <Input placeholder="Enter UOM" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Min Amount" name="min_amount">
                <InputNumber 
                  placeholder="0" 
                  min={0} 
                  style={{ width: '100%' }} 
                  formatter={(value) => `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} 
                  parser={(value: any) => value!.replace(/Rp\s?|(,*)/g, "")} 
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Max Amount" name="max_amount">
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
              <Form.Item label="Rate or Discount" name="rate_or_discount">
                <Select placeholder="Select">
                  <Option value="Discount Percentage">Discount Percentage</Option>
                  <Option value="Discount Amount">Discount Amount</Option>
                  <Option value="Rate">Rate</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Rate" name="rate">
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Discount %" name="discount_percentage">
                <InputNumber placeholder="0" min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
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
            <Col span={8}>
              <Form.Item label="Free Quantity" name="free_qty">
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Multiple Of Qty" name="multiple_of_qty">
                <InputNumber placeholder="0" min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Multiple Of UOM" name="multiple_of_uom">
                <Input placeholder="e.g., BOTOL" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Priority" name="priority">
                <Input placeholder="Enter priority" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Currency" name="currency">
                <Input placeholder="e.g., IDR" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Return Item Reference" name="return_item">
                <Select placeholder="Select item from return items">
                  {returnItems.map((item, index) => (
                    <Option key={index} value={item.item_hash_reference || `${item.item_code}-${index}`}>
                      {item.item_code} ({item.item_hash_reference})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Customer Group" name="customer_group">
                <Input placeholder="Enter customer group" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Territory" name="territory">
                <Input placeholder="Enter territory" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Applicable For" name="applicable_for">
                <Select placeholder="Select">
                  <Option value="Customer">Customer</Option>
                  <Option value="Customer Group">Customer Group</Option>
                  <Option value="Territory">Territory</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Promotion Expense Account" name="promotion_expense_account">
                <Input placeholder="Enter expense account" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Same Item" name="same_item" valuePropName="checked">
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Is Recursive" name="is_recursive" valuePropName="checked">
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Is Bundle" name="is_bundle_promotion" valuePropName="checked">
                <Switch checkedChildren="Yes" unCheckedChildren="No" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormModal>
    </ConfigProvider>
  );
};

export default EditReturnRequestPage;