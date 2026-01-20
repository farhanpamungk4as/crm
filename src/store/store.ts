// store/store.ts

import { configureStore } from '@reduxjs/toolkit';
import branchReducer from './slices/branchSlice';
import divisionReducer from './slices/divisionsSlice';
import roleReducer from './slices/roleSlice';
import itemReducer from './slices/itemSlice';
import bankReducer from './slices/bankSlice';
import bankAccountReducer from './slices/bankAccountSlice';
import uomReducer from './slices/uomSlice';
import customerReducer from './slices/customerSlice';
import eCashReducer from './slices/eCashSlice';
import quotationReducer from './slices/quotationSlice';
import salesPersonReducer from './slices/salesPersonSlice';
import salesTaxesAndChargesReducer from './slices/salesTaxesAndChargesSlice';
import salesInvoiceReducer from './slices/salesInvoiceSlice';
import invoicePrincipalReducer from './slices/invoicePrincipalSlice';
import pjpReducer from './slices/pjpSlice';
import pricelistReducer from './slices/priceListSlice'
import itemPriceReducer from './slices/itemPriceSlice'
import customerRegistrationReducer from './slices/customerRegistrationSlice'
import pjpCallsReducer from './slices/pjpCallSlice'
import userReducer from './slices/userSlice'
import itemSummaryBalanceReducer from './slices/itemSummaryBalanceSlice';
import employeeReducer from './slices/employeeSlice'
import customerGroupReducer from './slices/customerGroupSlice'
import addressReducer from './slices/addressSlice'
import activityLogsReducer from './slices/activityLogSlice'
import dataImportReducer from './slices/dataImportSlice'
import commentReducer from './slices/commentSlice';
import integrationLogReducer from './slices/integrationLogSlice'
import returnRequestReducer from './slices/returnRequestSlice'
import userPermisionReducer from './slices/userPermissionSlice'
import stockTakeReducer from './slices/stockTakeSlice'


export const store = configureStore({
  reducer: {
    branch: branchReducer,
    division: divisionReducer,
    role: roleReducer,
    item: itemReducer,
    bank: bankReducer,
    bankAccount: bankAccountReducer,
    uom: uomReducer,
    customer: customerReducer,
    eCash: eCashReducer,
    quotation: quotationReducer,
    salesPerson: salesPersonReducer,
    salesTaxesAndCharges: salesTaxesAndChargesReducer,
    salesInvoice: salesInvoiceReducer,
    invoicePrincipal: invoicePrincipalReducer,
    pjp: pjpReducer,
    priceList: pricelistReducer,
    itemPrice: itemPriceReducer,
    customerRegistration: customerRegistrationReducer,
    pjpCall: pjpCallsReducer,
    user: userReducer,
    itemSummaryBalance: itemSummaryBalanceReducer,
    employee: employeeReducer,
    customerGroup: customerGroupReducer,
    address: addressReducer,
    activityLog: activityLogsReducer,
    dataImport: dataImportReducer,
    comment: commentReducer,
    integrationLog: integrationLogReducer,
    returnRequest: returnRequestReducer,
    userPermission: userPermisionReducer,
    stockTake: stockTakeReducer,
    

  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;