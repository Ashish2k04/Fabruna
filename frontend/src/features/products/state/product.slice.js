import {createSlice} from '@reduxjs/toolkit';
import { act } from 'react';

const productSlice = createSlice({
    name: "product",
    initialState: {
        sellerproducts: []
    },
    reducers: {
        setSellerProducts: (state, action) => {
            state.sellerproducts = action.payload
        }
    }
})