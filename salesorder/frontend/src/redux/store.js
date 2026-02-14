import { configureStore } from '@reduxjs/toolkit';
import masterDataReducer from './slices/masterDataSlice';
import salesOrderReducer from './slices/salesOrderSlice';

export const store = configureStore({
    reducer: {
        masterData: masterDataReducer,
        salesOrder: salesOrderReducer,
    },
});
