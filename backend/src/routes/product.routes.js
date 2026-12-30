import { Router } from 'express';
import { authenticateSeller } from '../middlewares/auth.middleware.js';
import { createProduct, getSellerProducts, getAllProducts } from '../controllers/product.controller.js';
import { uploadToMulter } from '../middlewares/multer.middleware.js';
import {CreateProductValidator} from "../validators/product.validator.js";

const productRouter = Router();

productRouter.post("/createProduct", authenticateSeller, uploadToMulter.array("image", 5), CreateProductValidator, createProduct);
productRouter.get("/seller", authenticateSeller, getSellerProducts);

productRouter.get("/getProducts", getAllProducts);

export default productRouter;