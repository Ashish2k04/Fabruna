import { Router } from 'express';
import { authenticateSeller } from '../middlewares/auth.middleware.js';
import { createProduct, getSellerProducts } from '../controllers/product.controller.js';
import { uploadToMulter } from '../middlewares/multer.middleware.js';
import {CreateProductValidator} from "../validators/product.validator.js";

const productRouter = Router();

productRouter.post("/createProduct", authenticateSeller, CreateProductValidator, uploadToMulter.array("image", 5), createProduct);
productRouter.get("/seller", authenticateSeller, getSellerProducts);

export default productRouter;