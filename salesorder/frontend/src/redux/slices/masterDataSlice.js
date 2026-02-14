import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:2003/api';

export const fetchClients = createAsyncThunk('masterData/fetchClients', async () => {
    const response = await axios.get(`${API_URL}/clients`);
    return response.data;
});

export const fetchItems = createAsyncThunk('masterData/fetchItems', async () => {
    const response = await axios.get(`${API_URL}/items`);
    return response.data;
});

const masterDataSlice = createSlice({
    name: 'masterData',
    initialState: {
        clients: [],
        items: [],
        status: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchClients.fulfilled, (state, action) => {
                state.clients = action.payload;
            })
            .addCase(fetchItems.fulfilled, (state, action) => {
                state.items = action.payload;
            });
    },
});

export default masterDataSlice.reducer;
