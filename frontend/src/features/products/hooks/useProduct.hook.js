import { createProduct, getSellerProducts } from "../services/product.api";

export const useProduct = () => {

    async function handleCreateProduct (formData) {
        const data = await createProduct(formData);
        console.log(data.product)
        return data.product
    }

    async function handleGetSellerProduct(){
        const data = await getSellerProducts();
        console.log(data.products)
        return data.products
    }
}