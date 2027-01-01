import {createSlice} from '@reduxjs/toolkit';
import { act } from 'react';

const productSlice = createSlice({
    name: "product",
    initialState: {
        sellerproducts: [],
        products: []
    },
    reducers: {
        setSellerProducts: (state, action) => {
            state.sellerproducts = action.payload
        },
        setProducts: (state, action) => {
            state.products = action.payload
        }
    }
})

export const { setSellerProducts, setProducts } = productSlice.actions;
export default productSlice.reducer;