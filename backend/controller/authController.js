import { addressModel, cartModel, checkoutAttemptModel, orderModel, otpModel, productModel, userModel } from "../model/userModel.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import crypto from "crypto";
import razorpay from "../Config/razorpay.js"
import mongoose from "mongoose";
import transporter from "../Config/emailConfig.js";



// ===================================
// user register
// ===================================
export const registerController = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body
        const isExist = await userModel.findOne({ email })
        if (isExist) {
            res.json({
                success: false,
                code: 400,
                message: 'User Alredy Registerd?',
                error: true
            })
        }
        else {
            const hashPassword = await bcrypt.hash(password, 10)
            const data = new userModel({ name, email, password: hashPassword, phone })
            const userData = await data.save()
            res.json({
                success: true,
                code: 200,
                message: 'Congrutulation You Are Registerd',
                data: userData,
                error: false
            })

        }


    } catch (error) {
        res.json({
            success: false,
            code: 500,
            message: 'Internal Server Error?',
            error: true
        })
    }

}

// ===================================
//get User data
// ===================================
export const getUser = async (req, res) => {
    try {
        const data = await userModel.find()
        return res.json({
            success: true,
            code: 200,
            message: "User Fetched Successfully",
            data,
            error: false
        })
    }
    catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: "Internal Server Error",
            error: true
        })
    }
}

// ===================================
// Delete User 
// ===================================
export const deleteUser = async (req, res) => {
    try {
        const { _id } = req.params
        const result = await userModel.deleteOne({ _id })

        return res.json({
            success: true,
            code: 200,
            message: "Delete User!",
            result,
            error: false
        })
    }
    catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: "Internal Server Error",
            error: true
        })
    }

}

// ===================================
// user login
// ===================================
export const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await userModel.findOne({ email });

        if (!data) {
            return res.status(400).json({
                success: false,
                message: "User Not Found"
            });
        }

        const isMatch = await bcrypt.compare(password, data.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Incorrect Password"
            });
        }

        // Generate 6 Digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Hash OTP before saving
        const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");

        // Delete Previous OTP
        await otpModel.deleteMany({ email });

        // Save OTP
        await otpModel.create({
            email,
            otp: hashedOTP,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        // Send OTP Email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "JHATPAT Login OTP",
            text: `Your JHATPAT login OTP is ${otp}. It is valid for 5 minutes.`
        });

        res.status(200).json({
            success: true,
            message: "OTP sent successfully",
            email
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// ===================================
// otp verify controller 
// ===================================

export const verifyOTPController = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const hashedOTP = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const savedOTP = await otpModel.findOne({
            email,
            otp: hashedOTP,
            expiresAt: { $gt: new Date() }
        });

        if (!savedOTP) {
            return res.status(400).json({
                success: false,
                message: "Invalid or Expired OTP"
            });
        }

        // Get User
        const data = await userModel.findOne({ email });

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        // Delete OTP after successful verification
        await otpModel.deleteMany({ email });

        // Generate JWT only after OTP verification
        const payload = {
            _id: data._id,
            email: data.email,
            role: data.role
        };

        const token = jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.status(200).json({
            success: true,
            message: "Login Successfully!",
            data: {
                _id: data._id,
                email: data.email,
                role: data.role
            },
            token
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// ===================================
// Get User Profile
// ===================================
export const getUserProfileData = async (req, res) => {
    try {
        const userId = req.user._id;
        const data = await userModel.findById(userId);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User Profile Get Successfully",
            data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Admin Insert Products 
// ===================================
export const productsController = async (req, res) => {
    try {
        const { name, price, category, size } = req.body
        let { image } = req.files

        // Check Product Already Exists
        const existProduct = await productModel.findOne({ name })

        if (existProduct) {
            return res.json({
                success: false,
                code: 400,
                message: 'Product Already Exists',
                error: true
            })
        }

        // Upload Image
        await image.mv('./uploads/' + image.name)

        const data = new productModel({ name, image: image.name, price, category, size })
        const result = await data.save()
        return res.json({
            success: true,
            code: 201,
            message: 'Product Added Successfully',
            error: false,
            result
        })
    }
    catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: 'Internal Server Error?',
            error: true
        })
    }
}

// ===================================
// Delete Address
// ===================================
// Get A Products 
export const getProductData = async (req, res) => {
    try {
        const data = await productModel.find()
        return res.json({
            success: true,
            code: 200,
            message: "Products Fetched Successfully",
            data,
            error: false
        })
    }
    catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: "Internal Server Error",
            error: true
        })
    }
}

// ===================================
// Delete Address
// ===================================
// Delete a Products
export const deleteProducts = async (req, res) => {
    try {
        const { _id } = req.params
        const result = await productModel.deleteOne({ _id })
        return res.json({
            success: true,
            code: 200,
            message: "Delete Products!",
            result,
            error: false
        })
    }
    catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: "Internal Server Error",
            error: true
        })
    }

}

// ===================================
// Delete Address
// ===================================
// Update Products
export const updateProducts = async (req, res) => {
    try {
        const { _id } = req.params
        const { name, price, category, size } = req.body
        let { image } = req.files

        const existProduct = await productModel.findOne({
            name,
            _id: { $ne: _id }
        })

        if (existProduct) {
            return res.json({
                success: false,
                code: 400,
                message: "Product Already Exists",
                error: true
            })
        }

        await image.mv('./uploads/' + image.name)
        const data = await productModel.updateOne({ _id }, { $set: { name, image: image.name, price, category, size } })

        return res.json({
            success: true,
            code: 200,
            message: "Update Products!",
            data,
            error: false
        })
    }
    catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: "Internal Server Error",
            error: true
        })
    }

}

// ===================================
// Delete Address
// ===================================
// Get ProductDetial
export const getProductDetial = async (req, res) => {
    try {
        const { _id } = req.params;

        const product = await productModel.findById(_id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product Not Found!",
                error: true
            });
        }

        return res.json({
            success: true,
            code: 200,
            message: "Product Details Fetched!",
            data: product,
            error: false
        });

    } catch (error) {
        return res.json({
            success: false,
            code: 500,
            message: "Internal Server Error",
            error: true
        });
    }
};

// ===================================
// Delete Address
// ===================================
//Add To Cart
export const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const userId = req.user._id;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID required!"
            });
        }

        const product = await productModel.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found!"
            });
        }

        const cartItem = await cartModel.findOneAndUpdate(
            { userId, productId },
            { $inc: { quantity: 1 } },
            { returnDocument: "after", upsert: true }
        );

        return res.status(200).json({
            success: true,
            message: "Product added to cart!",
            data: cartItem,
            error: false
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// Get Cart Detial 
export const getMyCart = async (req, res) => {
    try {
        const userId = req.user._id;

        const data = await cartModel.find({ userId }).populate("productId");

        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully!",
            data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// REMOVE CART ITEM
export const removeCartItem = async (req, res) => {
    try {
        const { _id } = req.body;
        const userId = req.user._id;

        const data = await cartModel.findOneAndDelete({ _id, userId });

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found!",
                else: true
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product removed from cart!",
            data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// UPDATE QUANTITY
export const updateCartQuantity = async (req, res) => {
    try {
        const { _id } = req.body;
        const { quantity } = req.body;
        const userId = req.user._id;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1!"
            });
        }

        const cartItem = await cartModel.findOneAndUpdate(
            { _id, userId },
            { $set: { quantity } },
            { returnDocument: "after" }
        );

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Quantity updated!",
            data: cartItem
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// Clear Quantity
export const clearMyCart = async (req, res) => {
    try {
        const userId = req.user._id;

        await cartModel.deleteMany({ userId });

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// Add Address
export const addAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        const { label, fullName, phone, house, street, city, state, pincode, landmark } = req.body;

        // Check Duplicate Address
        const existingAddress = await addressModel.findOne({ userId, fullName, phone, house, street, city, state, pincode, landmark });

        if (existingAddress) {
            return res.status(409).json({
                success: false,
                message: "This address already exists"
            });
        }

        // Check user's existing addresses
        const addressCount = await addressModel.countDocuments({ userId });

        // Create New Address Document
        const newAddress = new addressModel({ userId, label, fullName, phone, house, street, city, state, pincode, landmark, isDefault: addressCount === 0 });

        // Save Address in Database
        const address = await newAddress.save();

        return res.status(201).json({
            success: true,
            message: "Address added successfully",
            data: address
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// Get Latest User Address
export const getLatestAddress = async (req, res) => {
    try {
        const userId = req.user._id;

        const address = await addressModel.findOne({ userId }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Latest address fetched successfully",
            data: address
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
// Get All User Addresses
export const getAllAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        const addresses = await addressModel.find({ userId })

        return res.status(200).json({
            success: true,
            message: "Addresses fetched successfully",
            data: addresses
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Delete Address
// ===================================
export const deleteAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        const { _id } = req.body;

        const address = await addressModel.findOneAndDelete({ _id, userId });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
//Paymen Section Start HELPER : SIGNATURE COMPARISON
// ===================================
const safeCompare = (a, b) => {

    if (
        typeof a !== "string" ||
        typeof b !== "string" ||
        !/^[a-f0-9]{64}$/i.test(a) ||
        !/^[a-f0-9]{64}$/i.test(b)
    ) {
        return false;
    }

    return crypto.timingSafeEqual(
        Buffer.from(a, "hex"),
        Buffer.from(b, "hex")
    );
};

// ===================================
// 1. CREATE ORDER
// ===================================
export const createOrder = async (req, res) => {

    try {

        const userId = req.user._id;

        const { addressId, paymentMethod, checkoutRequestId } = req.body;

        if (
            !mongoose.isValidObjectId(addressId) ||
            !["ONLINE", "COD"].includes(paymentMethod) ||
            typeof checkoutRequestId !== "string" ||
            !/^[a-f0-9-]{36}$/i.test(checkoutRequestId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid checkout details",
            });
        }

        // Check existing COD order
        if (paymentMethod === "COD") {

            const existingOrder = await orderModel.findOne({
                userId,
                checkoutRequestId,
            });

            if (existingOrder) {
                return res.status(200).json({
                    success: true,
                    data: {
                        orderId: existingOrder._id,
                    },
                    message: "Existing order returned",
                });
            }
        }

        // Check existing ONLINE attempt
        if (paymentMethod === "ONLINE") {

            const existingAttempt = await checkoutAttemptModel.findOne({
                userId,
                checkoutRequestId,
            });

            if (existingAttempt) {

                if (existingAttempt.status === "PAID") {
                    return res.status(200).json({
                        success: true,
                        message: "Payment already completed",
                        data: {
                            orderId: existingAttempt.orderId,
                        },
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: "Existing payment attempt returned",
                    data: {
                        attemptId: existingAttempt._id,
                        razorpayOrderId: existingAttempt.razorpayOrderId,
                        amount: Math.round(existingAttempt.totalAmount * 100),
                        currency: "INR",
                        key: process.env.RAZORPAY_KEY_ID,
                    },
                });
            }
        }

        // Verify address ownership
        const address = await addressModel.findOne({
            _id: addressId,
            userId,
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found",
            });
        }

        // Get cart
        const cartItems = await cartModel.find({
            userId,
        });

        if (!cartItems.length) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty",
            });
        }

        let itemsTotal = 0;

        const orderItems = [];

        // Verify all products from database
        for (const item of cartItems) {

            const product = await productModel.findById(
                item.productId
            );

            if (
                !product ||
                product.isAvailable === false ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0 ||
                !Number.isFinite(Number(product.price)) ||
                Number(product.price) < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or unavailable product",
                });
            }

            // Stock check
            if (
                Number.isFinite(product.stock) &&
                product.stock < item.quantity
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${product.name} is out of stock`,
                });
            }

            const price = Number(product.price);

            itemsTotal += price * item.quantity;

            orderItems.push({
                productId: product._id,
                name: product.name,
                image: product.image,
                price,
                quantity: item.quantity,
                size: product.size || product.unit,
            });
        }

        // Backend calculation
        const deliveryFee = 20;

        const totalAmount = itemsTotal + deliveryFee;

        if (
            !Number.isSafeInteger(
                Math.round(totalAmount * 100)
            ) ||
            totalAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order amount",
            });
        }

        // Common order data
        const orderData = {
            userId,
            checkoutRequestId,

            orderItems,

            shippingAddress: {
                label: address.label,
                fullName: address.fullName,
                phone: address.phone,
                house: address.house,
                street: address.street,
                landmark: address.landmark,
                city: address.city,
                state: address.state,
                pincode: address.pincode,
            },

            itemsTotal,
            deliveryFee,
            totalAmount,
            paymentMethod,

            paymentStatus: "PENDING",

            orderStatus:
                paymentMethod === "COD"
                    ? "CONFIRMED"
                    : "PENDING",
        };

        // Cart IDs snapshot
        const cartItemIds = cartItems.map(
            (item) => item._id
        );

        // COD - Create actual order

        if (paymentMethod === "COD") {

            const order = await orderModel.create(orderData);

            // Delete only purchased cart items
            await cartModel.deleteMany({
                userId,
                _id: { $in: cartItemIds },
            });

            return res.status(201).json({
                success: true,
                message: "COD order placed",
                data: {
                    orderId: order._id,
                },
            });
        }

        // ONLINE - Create Razorpay order

        const razorpayOrder = await razorpay.orders.create({

            amount: Math.round(totalAmount * 100),

            currency: "INR",

            receipt: checkoutRequestId,

            notes: {
                userId: userId.toString(),
                checkoutRequestId,
            },
        });

        // Create temporary payment attempt
        const attempt = await checkoutAttemptModel.create({

            userId,
            checkoutRequestId,
            orderItems,
            cartItemIds,
            shippingAddress: orderData.shippingAddress,
            itemsTotal,
            deliveryFee,
            totalAmount,

            razorpayOrderId: razorpayOrder.id,

            status: "PENDING",

            expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        });

        // IMPORTANT:
        // Abhi actual Order create nahi hua hai.

        return res.status(201).json({
            success: true,
            message: "Payment order created",

            data: {
                attemptId: attempt._id,
                razorpayOrderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                key: process.env.RAZORPAY_KEY_ID,
            },
        });

    } catch (error) {

        console.log("Create order:", error);

        if (error.code === 11000) {

            if (req.body.paymentMethod === "COD") {

                const existing = await orderModel.findOne({
                    userId: req.user._id,
                    checkoutRequestId: req.body.checkoutRequestId,
                });

                if (existing) {
                    return res.status(200).json({
                        success: true,
                        data: {
                            orderId: existing._id,
                        },
                    });
                }
            }

            if (req.body.paymentMethod === "ONLINE") {

                const existing = await checkoutAttemptModel.findOne({
                    userId: req.user._id,
                    checkoutRequestId: req.body.checkoutRequestId,
                });

                if (existing) {
                    return res.status(200).json({
                        success: true,
                        data: {
                            attemptId: existing._id,
                            razorpayOrderId: existing.razorpayOrderId,
                            amount: Math.round(existing.totalAmount * 100),
                            currency: "INR",
                            key: process.env.RAZORPAY_KEY_ID,
                        },
                    });
                }
            }
        }

        return res.status(500).json({
            success: false,
            message: "Order creation failed",
        });
    }
};

// ===================================
// 2. VERIFY PAYMENT
// ===================================
export const verifyPayment = async (req, res) => {

    try {

        const userId = req.user._id;

        const {
            attemptId,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        if (
            !mongoose.isValidObjectId(attemptId) ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment information",
            });
        }

        // Find temporary checkout attempt
        const attempt = await checkoutAttemptModel.findOne({
            _id: attemptId,
            userId,
        });

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Payment attempt not found",
            });
        }

        // Already paid
        if (attempt.status === "PAID" && attempt.orderId) {

            return res.status(200).json({
                success: true,
                message: "Already paid",
                data: {
                    orderId: attempt.orderId,
                },
            });
        }

        if (attempt.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                message: "Payment attempt is not pending",
            });
        }

        if (attempt.expiresAt && attempt.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Payment attempt expired",
            });
        }

        if (attempt.razorpayOrderId !== razorpay_order_id) {
            return res.status(400).json({
                success: false,
                message: "Razorpay order mismatch",
            });
        }

        // Signature verification
        const generatedSignature = crypto
            .createHmac(
                "sha256",
                process.env.RAZORPAY_KEY_SECRET
            )
            .update(
                `${attempt.razorpayOrderId}|${razorpay_payment_id}`
            )
            .digest("hex");

        if (
            !safeCompare(
                generatedSignature,
                razorpay_signature
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature",
            });
        }

        // Fetch actual payment from Razorpay
        const payment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        if (
            payment.order_id !== attempt.razorpayOrderId ||
            payment.amount !== Math.round(attempt.totalAmount * 100) ||
            payment.currency !== "INR" ||
            payment.status !== "captured"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment not captured or amount mismatch",
            });
        }

        // Create actual Order after payment

        const orderData = {

            userId: attempt.userId,

            checkoutRequestId: attempt.checkoutRequestId,

            orderItems: attempt.orderItems,

            shippingAddress: attempt.shippingAddress,

            itemsTotal: attempt.itemsTotal,

            deliveryFee: attempt.deliveryFee,

            totalAmount: attempt.totalAmount,

            paymentMethod: "ONLINE",

            paymentStatus: "PAID",

            orderStatus: "CONFIRMED",

            razorpayOrderId: attempt.razorpayOrderId,

            razorpayPaymentId: payment.id,

            paidAt: new Date(),
        };

        // Unique checkoutRequestId prevents duplicate orders
        let order;

        try {

            order = await orderModel.findOneAndUpdate(

                {
                    userId,
                    checkoutRequestId: attempt.checkoutRequestId,
                },

                {
                    $setOnInsert: orderData,
                },

                {
                    new: true,
                    upsert: true,
                    setDefaultsOnInsert: true,
                }
            );

        } catch (error) {

            if (error.code !== 11000) {
                throw error;
            }

            order = await orderModel.findOne({
                userId,
                checkoutRequestId: attempt.checkoutRequestId,
            });

            if (!order) {
                throw error;
            }
        }

        // Update attempt as PAID
        await checkoutAttemptModel.updateOne(

            {
                _id: attempt._id,
                userId,
            },

            {
                $set: {
                    status: "PAID",
                    razorpayPaymentId: payment.id,
                    orderId: order._id,
                    paidAt: new Date(),
                },
            }
        );

        // Delete only items from this checkout snapshot
        await cartModel.deleteMany({

            userId,

            _id: {
                $in: attempt.cartItemIds,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Payment verified and order placed",

            data: {
                orderId: order._id,
            },
        });

    } catch (error) {

        console.log("Verify payment:", error);

        return res.status(500).json({
            success: false,
            message: "Payment verification failed",
        });
    }
};

// ===================================
// Admin GET ALL ORDERS
// ===================================
export const AdmingetAllOrders = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = 8;

        const filter = {};

        if (req.query.status && req.query.status !== "All") {
            filter.orderStatus = req.query.status;
        }

        const totalOrders = await orderModel.countDocuments(filter);

        const orders = await orderModel.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            data: orders,
            totalOrders,
            totalPages: Math.ceil(totalOrders / limit),
            currentPage: page
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Admin UPDATE ORDER STATUS
// ===================================

export const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { orderStatus } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order ID"
            });
        }

        const allowedStatus = [
            "PROCESSING",
            "PACKED",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED"
        ];

        if (!allowedStatus.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order Status"
            });
        }

        const order = await orderModel.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // Payment check before delivery
        if (orderStatus === "DELIVERED") {

            if (
                order.paymentMethod === "COD" &&
                order.paymentStatus !== "PAID"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "COD payment is still pending"
                });
            }

            if (order.paymentMethod === "ONLINE" &&
                order.paymentStatus !== "PAID"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Online payment is not completed"
                });
            }
        }

        // Update status
        order.orderStatus = orderStatus;

        if (orderStatus === "DELIVERED") {
            order.deliveredAt = new Date();
        }

        await order.save();

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            data: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ===================================
// Get User ORDER Data
// ===================================
export const getMyOrders = async (req, res) => {
    try {

        const orders = await orderModel.find({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};







