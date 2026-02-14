import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:2003/api/orders';

export const fetchOrders = createAsyncThunk('salesOrder/fetchOrders', async () => {
    const response = await axios.get(API_URL);
    return response.data;
});

export const createOrder = createAsyncThunk('salesOrder/createOrder', async (order) => {
    const response = await axios.post(API_URL, order);
    return response.data;
});

export const updateOrder = createAsyncThunk('salesOrder/updateOrder', async ({ id, order }) => {
    const response = await axios.put(`${API_URL}/${id}`, order);
    return response.data;
});

const salesOrderSlice = createSlice({
    name: 'salesOrder',
    initialState: {
        orders: [],
        status: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.orders = action.payload;
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.orders.push(action.payload);
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.error = action.error.message;
            })
            .addCase(updateOrder.fulfilled, (state, action) => {
                const index = state.orders.findIndex(o => o.id === action.payload.id);
                if (index !== -1) {
                    state.orders[index] = action.payload;
                }
            })
            .addCase(updateOrder.rejected, (state, action) => {
                state.error = action.error.message;
            });
    },
});

export default salesOrderSlice.reducer;
