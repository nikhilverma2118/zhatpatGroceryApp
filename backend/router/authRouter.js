import express from 'express'
import { addAddress, addToCart, AdmingetAllOrders, clearMyCart, createOrder, deleteAddress, deleteProducts, deleteUser, getAllAddress, getLatestAddress, getMyCart, getMyOrders, getProductData, getProductDetial, getUser, getUserProfileData, loginController, productsController, registerController, removeCartItem, updateCartQuantity, updateOrderStatus, updateProducts, verifyOTPController, verifyPayment } from '../controller/authController.js';
import middleware from '../middleware/AuthMiddleware.js';


const router = express.Router()


//=> Public Router.................
router.post("/register", registerController)
router.post("/login", loginController)
router.post("/verify-otp", verifyOTPController);

// =>Protected Router...............

// Admin Route
router.get('/get-user', middleware('admin'), getUser)
router.delete('/delete-user/:_id', middleware('admin'), deleteUser)
router.post("/addProducts", middleware('admin'), productsController)
router.delete('/del-products/:_id', middleware('admin'), deleteProducts)
router.put('/update-products/:_id', middleware('admin'), updateProducts)
router.get("/get-admin-profile", middleware('admin'), getUserProfileData);
router.get("/admin/orders", middleware("admin"), AdmingetAllOrders);
router.patch("/admin/update-orders-status/:id/status", middleware("admin"), updateOrderStatus);


// User Route
router.get('/get-products-detial/:_id', middleware('user'), getProductDetial)
router.post("/add-to-cart", middleware('user'), addToCart);
router.get("/get-cart-data", middleware('user'), getMyCart);
router.delete("/remove-cart-item", middleware('user'), removeCartItem);
router.put("/update-cart-quantity", middleware('user'), updateCartQuantity);
router.delete("/clear-my-cart", middleware('user'), clearMyCart);
router.get("/get-user-profile", middleware('user'), getUserProfileData);
router.post("/add-address", middleware("user"), addAddress);
router.get("/get-latest-address", middleware("user"), getLatestAddress);
router.get("/get-all-address", middleware("user"), getAllAddress);
router.delete("/delete-address", middleware("user"), deleteAddress);
router.post("/create-order", middleware("user"), createOrder);
router.post("/verify-payment", middleware("user"), verifyPayment);
router.get("/my-orders", middleware("user"), getMyOrders);




// Common Routes
router.get('/get-products', getProductData)





export default router;