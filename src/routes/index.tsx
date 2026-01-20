import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/dashboard';
import LoginPage from '../pages/login/login';
import ProtectedRoute from './ProtectedRoute';
import RegistrationPage from '../pages/registration';
import ProductListPage from '../pages/branch/list-branch';
import EditBranchPage from '../pages/branch/edit-branch';
import DivisionListPage from '../pages/division/list-division';
import RoleListPage from '../pages/role/list-role';
import ItemListPage from '../pages/item/list-item';
import AddBranchPage from '../pages/branch/add-branch';
import EditItemPage from '../pages/item/edit-item';
import AddItemPage from '../pages/item/add-item';
import AddDivisionPage from '../pages/division/add-division';
import EditDivisionPage from '../pages/division/edit-division';
import EditRolePage from '../pages/role/edit-role';
import AddRolePage from '../pages/role/add-role';
import BankList from '../pages/bank/list-bank';
import BankAccountList from '../pages/bank-account/list-bank-account';
import UomList from '../pages/uom/list-uom';
import AddBankAccountPage from '../pages/bank-account/add-bank-account';
import AddBankPage from '../pages/bank/add-bank';
import EditBankAccountPage from '../pages/bank-account/edit-bank-account';
import EditBankPage from '../pages/bank/edit-bank';
import AddItemUomPage from '../pages/uom/add-uom';
import EditItemUomPage from '../pages/uom/edit-uom';
import CustomerListPage from '../pages/customer/list-customer';
import AddCustomerPage from '../pages/customer/add-customer';
import EditCustomerPage from '../pages/customer/edit-customer';
import ECashListPage from '../pages/e-cash/list-eCash';
import AddeCashPage from '../pages/e-cash/add-e-cash';
import EditeCashPage from '../pages/e-cash/edit-e-cash';
import QuotationListPage from '../pages/quotation/list-quotation';
import AddQuotationPage from '../pages/quotation/add-quotation';
import EditQuotationPage from '../pages/quotation/edit-quotation';
import SalesPersonListPage from '../pages/sales-person/list-sales-person';
import AddSalesPersonPage from '../pages/sales-person/add-sales-person';
import EditsalespersonPage from '../pages/sales-person/edit-sales-person';
import SalesTaxesAndChargesListPage from '../pages/sales-taxes-and-charges/list-sales-taxes-and-charges';
import AddSalesTaxesandChargesPage from '../pages/sales-taxes-and-charges/add-sales-taxes-and-charges';
import EditSalesTaxesandChargesPage from '../pages/sales-taxes-and-charges/edit-sales-taxes-and-charges';
import SalesInvoiceListPage from '../pages/sales-invoice/list-sales-invoice';
import AddSalesInvoicePage from '../pages/sales-invoice/add-sales-invoice';
import EditsalesInvoicePage from '../pages/sales-invoice/edit-sales-invoice';
import InvoicePrincipalListPage from '../pages/invoice-principal/list-invoice-principal';
import AddInvoicePrincipalPage from '../pages/invoice-principal/add-invoice-principal';
import EditInvoicePrincipalPage from '../pages/invoice-principal/edit-invoice-principal';
import PJPListPage from '../pages/pjp/list-pjp';
import AddPJPPage from '../pages/pjp/add-pjp';
import EditPJPPage from '../pages/pjp/edit-pjp';
import PriceListListPage from '../pages/pricelist/list-price-list';
import AddPriceListPage from '../pages/pricelist/add-price-list';
import EditPriceListPage from '../pages/pricelist/edit-price-list';
import ItemPriceListPage from '../pages/item-price/list-item-price';
import AddItemPricePage from '../pages/item-price/add-item-price';
import EditItemPricePage from '../pages/item-price/edit-item-price';
import CustomerRegistrationListPage from '../pages/customer-registration/list-customer-registration';
import AddCustomerRegistrationPage from '../pages/customer-registration/add-customer-registration';
import EditCustomerRegistrationPage from '../pages/customer-registration/edit-customer-registration';
import PJPCallListPage from '../pages/pjp-call/list-pjp-call';
import AddPJPCallPage from '../pages/pjp-call/add-pjp-call';
import EditPJPCallPage from '../pages/pjp-call/edit-pjp-call';
import UserListPage from '../pages/user/list-user';
import AddUserPage from '../pages/user/add-user';
import EditUserPage from '../pages/user/edit-user';
import EmployeeListPage from '../pages/employee/list-employee';
import AddemployeePage from '../pages/employee/add-employee';
import EditemployeePage from '../pages/employee/edit-employee';
import ItemSummaryBalanceListPage from '../pages/item-summary-balance/list-item-summary-balance';
import AddItemSummaryBalancePage from '../pages/item-summary-balance/add-item-summary-balance';
import EditItemSummaryBalancePage from '../pages/item-summary-balance/edit-item-summary-balance';
import CustomerGroupListPage from '../pages/customer-group/list-customer-group';
import AddCustomerGroupPage from '../pages/customer-group/add-customer-group';
import EditCustomerGroupPage from '../pages/customer-group/edit-customer-group';
import AddressListPage from '../pages/address/list-address';
import AddAddressPage from '../pages/address/add-address';
import EditAddressPage from '../pages/address/edit-address';
import ActivityLogListPage from '../pages/activity-log/list-activity-log';
import EditActivityLogPage from '../pages/activity-log/edit-activity-log';
import DataImportListPage from '../pages/data-import/list-data-import';
import AddDataImportPage from '../pages/data-import/add-data-import';
import EditDataImportPage from '../pages/data-import/edit-data-import';
import CommentList from '../pages/comment/list-comment';
import IntegrationLogList from '../pages/integration-log/list-integration-log';
import ReturnRequestListPage from '../pages/return-request/list-return-request';
import EditReturnRequestPage from '../pages/return-request/edit-return-request'
import AddReturnRequestPage from '../pages/return-request/add-return-request';
import UserPermissionList from '../pages/user-permission/list-user-permission';
import EditUserPermissionPage from '../pages/user-permission/edit-user-permission'
import AddUserPermissionPage from '../pages/user-permission/add-user-permission';
import StockTakeList from '../pages/stock-take/list-stock-take';
import AddStockTakePage from '../pages/stock-take/add-stock-take';


// Konfigurasi routes dalam array
const routeConfig = [
  // Public routes
  { path: '/', element: <Navigate to="/login" replace />, protected: false },
  { path: '/login', element: <LoginPage />, protected: false },
  
  // Protected routes
  { path: '/dashboard', element: <Dashboard />, protected: true },
  { path: '/dashboard/registration', element: <RegistrationPage />, protected: true },
  
  // Role routes
  { path: '/dashboard/role/role-list', element: <RoleListPage />, protected: true },
  { path: '/dashboard/role/role-list/add-role', element: <AddRolePage />, protected: true },
  { path: '/dashboard/role/role-list/:name/view', element: <EditRolePage  />, protected: true },
  { path: '/dashboard/role/role-list/:name/edit-role', element: <EditRolePage />, protected: true },
  
  // Bank routes
  { path: '/dashboard/bank/bank-list', element: <BankList />, protected: true },
  { path: '/dashboard/bank/bank-list/add-bank', element: <AddBankPage />, protected: true },
  { path: '/dashboard/bank/bank-list/:name/view', element: <EditBankPage  />, protected: true },
  { path: '/dashboard/bank/bank-list/:name/edit-bank', element: <EditBankPage />, protected: true },
  
  // Bank Account routes
  { path: '/dashboard/bank-account/bank-account-list', element: <BankAccountList />, protected: true },
  { path: '/dashboard/bank-account/bank-account-list/add-bank-account', element: <AddBankAccountPage />, protected: true },
  { path: '/dashboard/bank-account/bank-account-list/:name/view', element: <EditBankAccountPage  />, protected: true },
  { path: '/dashboard/bank-account/bank-account-list/:name/edit-bank-account', element: <EditBankAccountPage />, protected: true },
  
  // Item routes
  { path: '/dashboard/item/item-list', element: <ItemListPage />, protected: true },
  { path: '/dashboard/item/item-list/add-item', element: <AddItemPage />, protected: true },
  { path: '/dashboard/item/item-list/:name/view', element: <EditItemPage  />, protected: true },
  { path: '/dashboard/item/item-list/:name/edit-item', element: <EditItemPage />, protected: true },
  
  // UOM routes
  { path: '/dashboard/uom/uom-list', element: <UomList />, protected: true },
  { path: '/dashboard/uom/uom-list/add-uom', element: <AddItemUomPage />, protected: true },
  { path: '/dashboard/uom/uom-list/:name/view', element: <EditItemUomPage  />, protected: true },
  { path: '/dashboard/uom/uom-list/:name/edit-uom', element: <EditItemUomPage />, protected: true },
  
  // Branch routes
  { path: '/dashboard/branch/branch-list', element: <ProductListPage />, protected: true },
  { path: '/dashboard/branch/branch-list/add-branch', element: <AddBranchPage />, protected: true },
  { path: '/dashboard/branch/branch-list/:name/view', element: <EditBranchPage  />, protected: true },
  { path: '/dashboard/branch/branch-list/:name/edit-branch', element: <EditBranchPage />, protected: true },
  
  // Division routes
  { path: '/dashboard/division/division-list', element: <DivisionListPage />, protected: true },
  { path: '/dashboard/division/division-list/add-division', element: <AddDivisionPage />, protected: true },
  { path: '/dashboard/division/division-list/:name/view', element: <EditDivisionPage  />, protected: true },
  { path: '/dashboard/division/division-list/:name/edit-division', element: <EditDivisionPage />, protected: true },

  // Customer routes
  { path: '/dashboard/customer/customer-list', element: <CustomerListPage />, protected: true },
  { path: '/dashboard/customer/customer-list/add-customer', element: <AddCustomerPage />, protected: true },
  { path: '/dashboard/customer/customer-list/:name/view', element: <EditCustomerPage  />, protected: true },
  { path: '/dashboard/customer/customer-list/:name/edit-customer', element: <EditCustomerPage />, protected: true },

  { path: '/dashboard/e-cash/e-cash-list', element: <ECashListPage />, protected: true },
  { path: '/dashboard/e-cash/e-cash-list/add-e-cash', element: <AddeCashPage />, protected: true },
  { path: '/dashboard/e-cash/e-cash-list/:id/view', element: <EditeCashPage  />, protected: true },
  { path: '/dashboard/e-cash/e-cash-list/:id/edit-e-cash', element: <EditeCashPage />, protected: true },

  { path: '/dashboard/quotation/quotation-list', element: <QuotationListPage />, protected: true },
  { path: '/dashboard/quotation/quotation-list/add-quotation', element: <AddQuotationPage />, protected: true },
  { path: '/dashboard/quotation/quotation-list/:id/view', element: <EditQuotationPage  />, protected: true },
  { path: '/dashboard/quotation/quotation-list/:id/edit-quotation', element: <EditQuotationPage />, protected: true },

  { path: '/dashboard/sales-person/sales-person-list', element: <SalesPersonListPage />, protected: true },
  { path: '/dashboard/sales-person/sales-person-list/add-sales-person', element: <AddSalesPersonPage />, protected: true },
  { path: '/dashboard/sales-person/sales-person-list/:name/view', element: <EditsalespersonPage  />, protected: true },
  { path: '/dashboard/sales-person/sales-person-list/:name/edit-sales-person', element: <EditsalespersonPage />, protected: true },

  { path: '/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list', element: <SalesTaxesAndChargesListPage />, protected: true },
  { path: '/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list/add-sales-taxes-and-charges', element: <AddSalesTaxesandChargesPage />, protected: true },
  { path: '/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list/:name/view', element: <EditSalesTaxesandChargesPage  />, protected: true },
  { path: '/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list/:name/edit-sales-taxes-and-charges', element: <EditSalesTaxesandChargesPage />, protected: true },

  { path: '/dashboard/sales-invoice/sales-invoice-list', element: <SalesInvoiceListPage />, protected: true },
  { path: '/dashboard/sales-invoice/sales-invoice-list/add-sales-invoice', element: <AddSalesInvoicePage />, protected: true },
  { path: '/dashboard/sales-invoice/sales-invoice-list/:name/view', element: <EditsalesInvoicePage  />, protected: true },
  { path: '/dashboard/sales-invoice/sales-invoice-list/:name/edit-sales-invoice', element: <EditsalesInvoicePage />, protected: true },

  { path: '/dashboard/invoice-principal/invoice-principal-list', element: <InvoicePrincipalListPage />, protected: true },
  { path: '/dashboard/invoice-principal/invoice-principal-list/add-invoice-principal', element: <AddInvoicePrincipalPage />, protected: true },
  { path: '/dashboard/invoice-principal/invoice-principal-list/:id/view', element: <EditInvoicePrincipalPage  />, protected: true },
  { path: '/dashboard/invoice-principal/invoice-principal-list/:id/edit-invoice-principal', element: <EditInvoicePrincipalPage />, protected: true },

  { path: '/dashboard/pjp/pjp-list', element: <PJPListPage />, protected: true },
  { path: '/dashboard/pjp/pjp-list/add-pjp', element: <AddPJPPage />, protected: true },
  { path: '/dashboard/pjp/pjp-list/:id/view', element: <EditPJPPage  />, protected: true },
  { path: '/dashboard/pjp/pjp-list/:id/edit-pjp', element: <EditPJPPage />, protected: true },

  { path: '/dashboard/price-list/price-list-list', element: <PriceListListPage />, protected: true },
  { path: '/dashboard/price-list/price-list-list/add-price-list', element: <AddPriceListPage />, protected: true },
  { path: '/dashboard/price-list/price-list-list/:name/view', element: <EditPriceListPage  />, protected: true },
  { path: '/dashboard/price-list/price-list-list/:name/edit-price-list', element: <EditPriceListPage />, protected: true },

  { path: '/dashboard/item-price/item-price-list', element: <ItemPriceListPage />, protected: true },
  { path: '/dashboard/item-price/item-price-list/add-item-price', element: <AddItemPricePage />, protected: true },
  { path: '/dashboard/item-price/item-price-list/:name/view', element: <EditItemPricePage  />, protected: true },
  { path: '/dashboard/item-price/item-price-list/:name/edit-item-price', element: <EditItemPricePage />, protected: true },

  { path: '/dashboard/customer-registration/customer-registration-list', element: <CustomerRegistrationListPage />, protected: true },
  { path: '/dashboard/customer-registration/customer-registration-list/add-customer-registration', element: <AddCustomerRegistrationPage />, protected: true },
  { path: '/dashboard/customer-registration/customer-registration-list/:id/view', element: <EditCustomerRegistrationPage  />, protected: true },
  { path: '/dashboard/customer-registration/customer-registration-list/:id/edit-customer-registration', element: <EditCustomerRegistrationPage />, protected: true },

  { path: '/dashboard/pjp-call/pjp-call-list', element: <PJPCallListPage />, protected: true },
  { path: '/dashboard/pjp-call/pjp-call-list/add-pjp-call', element: <AddPJPCallPage />, protected: true },
  { path: '/dashboard/pjp-call/pjp-call-list/:id/view', element: <EditPJPCallPage />, protected: true },
  { path: '/dashboard/pjp-call/pjp-call-list/:id/edit-pjp-call', element: <EditPJPCallPage />, protected: true },

  { path: '/dashboard/pjp-call/pjp-call-list', element: <PJPCallListPage />, protected: true },
  { path: '/dashboard/pjp-call/pjp-call-list/add-pjp-call', element: <AddPJPCallPage />, protected: true },
  { path: '/dashboard/pjp-call/pjp-call-list/:id/view', element: <EditPJPCallPage />, protected: true },
  { path: '/dashboard/pjp-call/pjp-call-list/:id/edit-pjp-call', element: <EditPJPCallPage />, protected: true },

  { path: '/dashboard/user/user-list', element: <UserListPage />, protected: true },
  { path: '/dashboard/user/user-list/add-user', element: <AddUserPage />, protected: true },
  { path: '/dashboard/user/user-list/:name/view', element: <EditUserPage />, protected: true },
  { path: '/dashboard/user/user-list/:name/edit-user', element: <EditUserPage />, protected: true },

  { path: '/dashboard/item-summary-balance/item-summary-balance-list', element: <ItemSummaryBalanceListPage />, protected: true },
  { path: '/dashboard/item-summary-balance/item-summary-balance-list/add-item-summary-balance', element: <AddItemSummaryBalancePage />, protected: true },
  { path: '/dashboard/item-summary-balance/item-summary-balance-list/:id/view', element: <EditItemSummaryBalancePage />, protected: true },
  { path: '/dashboard/item-summary-balance/item-summary-balance-list/:id/edit-item-summary-balance', element: <EditItemSummaryBalancePage />, protected: true },

  { path: '/dashboard/employee/employee-list', element: <EmployeeListPage />, protected: true },
  { path: '/dashboard/employee/employee-list/add-Employee', element: <AddemployeePage />, protected: true },  
  { path: '/dashboard/employee/employee-list/:name/view', element: <EditemployeePage />, protected: true },
  { path: '/dashboard/employee/employee-list/:name/edit-Employee', element: <EditemployeePage />, protected: true },

  { path: '/dashboard/customer-group/customer-group-list', element: <CustomerGroupListPage />, protected: true },
  { path: '/dashboard/customer-group/customer-group-list/add-customer-group', element: <AddCustomerGroupPage />, protected: true },
  { path: '/dashboard/customer-group/customer-group-list/:name/view', element: <EditCustomerGroupPage />, protected: true },
  { path: '/dashboard/customer-group/customer-group-list/:name/edit-customer-group', element: <EditCustomerGroupPage />, protected: true },

  { path: '/dashboard/addresss/addresss-list', element: <AddressListPage />, protected: true },
  { path: '/dashboard/addresss/addresss-list/add-addresss', element: <AddAddressPage />, protected: true },
  { path: '/dashboard/addresss/addresss-list/:name/view', element: <EditAddressPage />, protected: true },
  { path: '/dashboard/addresss/addresss-list/:name/edit-addresss', element: <EditAddressPage />, protected: true },

  { path: '/dashboard/activity-log/activity-log-list', element: <ActivityLogListPage />, protected: true },
  { path: '/dashboard/activity-log/activity-log-list/:id/view', element: <EditActivityLogPage />, protected: true },

  { path: '/dashboard/data-import/data-import-list', element: <DataImportListPage />, protected: true },
  { path: '/dashboard/data-import/data-import-list/add-data-import', element: <AddDataImportPage />, protected: true },
  { path: '/dashboard/data-import/data-import-list/:id/view', element: <EditDataImportPage />, protected: true },
  { path: '/dashboard/data-import/data-import-list/:id/edit-data-import', element: <EditDataImportPage />, protected: true },

  { path: '/dashboard/comment/comment-list', element: <CommentList />, protected: true },
  // { path: '/dashboard/comment/comment-list/add-comment', element: <AddCommentPage />, protected: true },
  // { path: '/dashboard/comment/comment-list/:id/view', element: <EditCommentPage />, protected: true },
  // { path: '/dashboard/comment/comment-list/:id/edit-comment', element: <EditCommentPage />, protected: true },

  { path: '/dashboard/integration-log/integration-log-list', element: <IntegrationLogList />, protected: true },
  



  { path: '/dashboard/return-request/return-request-list', element: <ReturnRequestListPage />, protected: true },
    { path: '/dashboard/return-request/return-request-list/add-return-request', element: <AddReturnRequestPage />, protected: true },
  { path: '/dashboard/return-request/return-request-list/:id/view', element: <EditReturnRequestPage />, protected: true },
  { path: '/dashboard/return-request/return-request-list/:id/edit-return-request', element: <EditReturnRequestPage />, protected: true },

  { path: '/dashboard/user-permission/user-permission-list', element: <UserPermissionList />, protected: true },
      { path: '/dashboard/user-permission/user-permission-list/add-user-permission', element: <AddUserPermissionPage />, protected: true },
  { path: '/dashboard/user-permission/user-permission-list/:user_ref/view', element: <EditUserPermissionPage />, protected: true },
  { path: '/dashboard/user-permission/user-permission-list/:user_ref/edit-user-permission', element: <EditUserPermissionPage />, protected: true },

  { path: '/dashboard/stock-take/stock-take-list', element: <StockTakeList />, protected: true },
    { path: '/dashboard/stock-take/stock-take-list/add-stock-take', element: <AddStockTakePage />, protected: true },

  
];

const AppRoutes = () => {
  const publicRoutes = routeConfig.filter(r => !r.protected);
  const protectedRoutes = routeConfig.filter(r => r.protected);

  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      {publicRoutes.map(({ path, element }) => (
        <Route key={path} path={path} element={element} />
      ))}

      {/* PROTECTED ROUTES */}
      <Route element={<ProtectedRoute />}>
        {protectedRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}
      </Route>
    </Routes>
  );
};


export default AppRoutes;