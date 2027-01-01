import axios from "axios";

const productApi = axios.create({
    baseURL: "/api/product",
    withCredentials: true
});

export async function createProduct(formData) {
     try{
        const response = await productApi.post("/createProduct", formData);
        console.log(response.data);
        return response.data;
     }
     catch(error){
        console.log(error.response?.data);
        throw error
     }
}

export async function getSellerProducts() {
   try{
      const response = await productApi.get("/seller");
      console.log(response.data);
      return response.data
   }
   catch(error){
      console.log(error.response?.data);
      throw error
   }
}

export async function getAllProducts() {
     try{
        const response = productApi.get("/getProducts");
        console.log(response.data);
        return response.products
     }
     catch(error){
      console.log(error.response?.data);
      throw error;
     }
}