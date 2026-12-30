import productModel from "../models/product.model.js";
import { uploadToImagekit } from "../services/imagekit.service.js";

async function createProduct(req, res, next) {
   try {
      const { title, description, priceAmount, priceCurrency } = req.body;
      const seller = req.user;

      const images = await Promise.all(req.files.map(async (file) => {
         return await uploadToImagekit({
            buffer: file.buffer,
            fileName: file.originalname,
            folder: "fabruna/products"
         })
      }))


      const product = await productModel.create({
         title,
         description,
         price: {
            amount: priceAmount,
            currency: priceCurrency || "INR"
         },
         images,
         seller: seller.id
      })


      res.status(201).json({
         message: "Product created successfully",
         success: true,
         product
      })

   }
   catch (error) {
      next(error);
   }
}

async function getSellerProducts(req, res, next) {
   try {
      const seller = req.user;

      const products = await productModel.find({seller: seller.id});

      if (!products) {
         return res.status(404).json({
            message: "No product found.",
            success: false
         })
      }

      return res.status(200).json({
         message: "Seller product fetched successfully.",
         success: true,
         products
      })
   }
   catch (error) {
      next(error);
   }
}

async function getAllProducts(req, res, next){
   try{
      const products = await productModel.find();

      return res.status(200).json({
         message: "Products fetched successfully.",
         success: true,
         products
      })
   }
   catch(error){
      next(error);
   }
}

export {
   createProduct,
   getSellerProducts,
   getAllProducts
}