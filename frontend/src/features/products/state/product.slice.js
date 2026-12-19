import {createSlice} from '@reduxjs/toolkit';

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

export const { setSellerProducts } = productSlice.actions;
export default productSlice.reducer;