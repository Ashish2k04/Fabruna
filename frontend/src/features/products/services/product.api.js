import axios from "axios";

const productApi = axios.create({
    baseURL: "/api/product",
    withCredentials: true
});

export async function createProduct({}) {
     try{

     }
     catch(error){
        console.log(error.response?.data);
        throw error
     }
}