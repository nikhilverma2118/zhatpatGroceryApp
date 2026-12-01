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

