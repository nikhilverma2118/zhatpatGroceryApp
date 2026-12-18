import { Schema, mongoose } from "mongoose";


// Register User Data
const registerUser = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true,
            unique: true
        },

        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);
export const userModel = mongoose.model("User", registerUser);


// Email Otp Model
const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
}, { timestamps: true });

export const otpModel = mongoose.model("OTP", otpSchema);



//Products Data 
const productsData = new Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    image: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    size: {
        type: String,
        required: true
    }

}, { timestamps: true }
);
export const productModel = mongoose.model('AllProducts', productsData)


//Cart Data
const cartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AllProducts",
            required: true
        },

        quantity: {
            type: Number,
            default: 1,
            min: 1
        }
    },
    { timestamps: true }
);

// *Ek user ke cart mein ek product ka sirf ek record
cartSchema.index(
    { userId: 1, productId: 1 },
    { unique: true }
);
export const cartModel = mongoose.model("Cart", cartSchema);


//Address Data
const addressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },

        label: {
            type: String,
            default: "Home"
        },

        fullName: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        house: {
            type: String,
            required: true
        },

        street: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        state: {
            type: String,
            required: true
        },

        pincode: {
            type: String,
            required: true
        },

        landmark: {
            type: String,
            default: ""
        },

        isDefault: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);
export const addressModel = mongoose.model("address", addressSchema);


//Razorpay Payment Final Order Data 
const orderSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },

    checkoutRequestId: {
        type: String,
        required: true,
    },

    orderItems: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        name: {
            type: String,
            required: true,
        },
        image: String,
        price: {
            type: Number,
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
        },
        size: String,
    }],

    shippingAddress: {
        label: String,
        fullName: String,
        phone: String,
        house: String,
        street: String,
        landmark: String,
        city: String,
        state: String,
        pincode: String,
    },

    itemsTotal: {
        type: Number,
        required: true,
    },

    deliveryFee: {
        type: Number,
        required: true,
    },

    totalAmount: {
        type: Number,
        required: true,
    },

    paymentMethod: {
        type: String,
        enum: ["ONLINE", "COD"],
        required: true,
    },

    paymentStatus: {
        type: String,
        enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
        default: "PENDING",
    },

    orderStatus: {
        type: String,
        enum: [
            "PENDING",
            "CONFIRMED",
            "PROCESSING",
            "PACKED",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED",
        ],
        default: "PENDING",
    },

    razorpayOrderId: {
        type: String,
    },

    razorpayPaymentId: {
        type: String,
    },

    paidAt: Date,
    deliveredAt: Date,

}, {
    timestamps: true,
});

// Prevent duplicate orders for same user and checkout request
orderSchema.index(
    { userId: 1, checkoutRequestId: 1 },
    { unique: true }
);

// Razorpay Order ID - unique only when string exists
orderSchema.index(
    { razorpayOrderId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            razorpayOrderId: { $type: "string" }
        }
    }
);

// Razorpay Payment ID - unique only when string exists
orderSchema.index(
    { razorpayPaymentId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            razorpayPaymentId: { $type: "string" }
        }
    }
);
export const orderModel = mongoose.model("Order", orderSchema);

// webhookEventModel model :- Razorpay same event dobara bhej sakta hai. Is model se duplicate webhook process nahi hoga.

const webhookEventSchema = new mongoose.Schema({

    eventId: {
        type: String,
        required: true,
        unique: true,
    },

    eventType: {
        type: String,
        required: true,
    },

}, {
    timestamps: true,
});

export const webhookEventModel = mongoose.model(
    "WebhookEvent",
    webhookEventSchema
);


// Tamprary Order Data 
const checkoutAttemptSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        checkoutRequestId: {
            type: String,
            required: true,
        },

        orderItems: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },
                name: String,
                image: String,
                price: Number,
                quantity: Number,
                size: String,
            },
        ],

        // Checkout ke time cart mein jo items the
        cartItemIds: [
            {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
            },
        ],

        shippingAddress: {
            label: String,
            fullName: String,
            phone: String,
            house: String,
            street: String,
            landmark: String,
            city: String,
            state: String,
            pincode: String,
        },

        itemsTotal: {
            type: Number,
            required: true,
        },

        deliveryFee: {
            type: Number,
            required: true,
        },

        totalAmount: {
            type: Number,
            required: true,
        },

        razorpayOrderId: {
            type: String,
            required: true,
            unique: true,
        },

        razorpayPaymentId: {
            type: String,
            default: undefined,
        },

        status: {
            type: String,
            enum: ["PENDING", "PAID", "FAILED", "EXPIRED"],
            default: "PENDING",
        },

        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            default: null,
        },

        paidAt: {
            type: Date,
            default: null,
        },

        expiresAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

checkoutAttemptSchema.index(
    { userId: 1, checkoutRequestId: 1 },
    { unique: true }
);

checkoutAttemptSchema.index(
    { razorpayPaymentId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            razorpayPaymentId: { $type: "string" },
        },
    }
);

export const checkoutAttemptModel = mongoose.model("CheckoutAttempt", checkoutAttemptSchema
);








