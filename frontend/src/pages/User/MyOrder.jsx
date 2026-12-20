import ProtectedRouter from '../../components/common/ProtectedRouter'
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

const statusSteps = [
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "OUT_FOR_DELIVERY",
    "DELIVERED"
];

const statusNames = {
    CONFIRMED: "Confirmed",
    PROCESSING: "Processing",
    PACKED: "Packed",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled"
};

const MyOrder = () => {

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    // Token
    let token = JSON.parse(localStorage.getItem("loginToken"))

    // Get Logged-in User Orders
    const getMyOrders = async () => {
        try {
            setError("");

            const res = await axios.get(
                `${API}/api/my-orders`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (res.data.success) {
                setOrders(res.data.data);

                // First order automatically selected
                setSelectedOrder(prev => {
                    if (!prev) {
                        return res.data.data[0] || null;
                    }

                    return res.data.data.find(
                        order => order._id === prev._id
                    ) || res.data.data[0] || null;
                });
            }

        } catch (error) {
            console.log(error);
            setError(
                error.response?.data?.message ||
                "Unable to fetch your orders"
            );
        }
    };

    useEffect(() => {
        getMyOrders();
    }, []);

    // Search Orders
    const filteredOrders = orders.filter(order =>
        order._id.toLowerCase().includes(search.toLowerCase())
    );

    const getStatusClass = (status) => {
        return status?.toLowerCase().replaceAll("_", "-");
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getImage = (image) => {
        if (!image) return "";

        return image.startsWith("http")
            ? image
            : `${API}/uploads/${image}`;
    };

    const currentStep = statusSteps.indexOf(
        selectedOrder?.orderStatus
    );

    return (
        <div className="my-orders-page">

            {/* Header */}
            <div className="my-orders-header">

                <div className="my-orders-title">

                    <Link to="/dashboard" className="btn btn-outline-danger btn-sm">
                        ← Dashboard
                    </Link>

                    <div>
                        <h3>My Orders</h3>
                        <p>Track and manage your orders</p>
                    </div>
                </div>

                <div className="my-order-search">
                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Search by order id..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

            </div>

            {error && (
                <p className="my-orders-error">{error}</p>
            )}

            <div className="my-orders-layout">

                {/* LEFT: Orders List */}
                <div className="my-orders-list">

                    {filteredOrders.length > 0 ? (
                        filteredOrders.map(order => (
                            <div
                                key={order._id}
                                className={`my-order-card ${selectedOrder?._id === order._id
                                    ? "selected"
                                    : ""
                                    }`}
                                onClick={() => setSelectedOrder(order)}
                            >

                                <div className="my-order-image">
                                    {order.orderItems?.[0]?.image ? (
                                        <img
                                            src={getImage(order.orderItems[0].image)}
                                            alt="Product"
                                        />
                                    ) : (
                                        <span>🛒</span>
                                    )}
                                </div>

                                <div className="my-order-card-info">

                                    <h6>
                                        #{order._id.slice(-6).toUpperCase()}
                                    </h6>

                                    <p>
                                        {formatDate(order.createdAt)}
                                        {" "}•{" "}
                                        {formatTime(order.createdAt)}
                                    </p>

                                </div>

                                <div className="my-order-card-right">

                                    <span className={`my-order-status ${getStatusClass(order.orderStatus)}`}>
                                        {statusNames[order.orderStatus]}
                                    </span>

                                    <strong>₹{order.totalAmount}</strong>

                                </div>

                                <span className="order-arrow">›</span>

                            </div>
                        ))
                    ) : (
                        <div className="no-my-orders">
                            {search ? "No matching orders found" : "You have no orders yet"}
                        </div>
                    )}

                </div>

                {/* RIGHT: Tracking Details */}
                {selectedOrder && (
                    <div className="my-order-tracking">

                        {/* Tracking Header */}
                        <div className="tracking-header">

                            <div>
                                <h4>
                                    <span>⬡</span> Order Tracking
                                </h4>

                                <p>
                                    Order ID:
                                    <strong>
                                        #{selectedOrder._id.slice(-6).toUpperCase()}
                                    </strong>

                                    <span className="tracking-divider">|</span>

                                    Order Date: {formatDate(selectedOrder.createdAt)}
                                    {" "}{formatTime(selectedOrder.createdAt)}
                                </p>
                            </div>

                        </div>

                        {/* Timeline */}
                        {selectedOrder.orderStatus === "CANCELLED" ? (
                            <div className="cancelled-order-message">
                                <span>✕</span>
                                <div>
                                    <strong>Order Cancelled</strong>
                                    <p>This order has been cancelled.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="tracking-timeline">

                                {statusSteps.map((step, index) => {

                                    const completed = currentStep >= index;
                                    const active = currentStep === index;

                                    return (
                                        <div
                                            className={`tracking-step ${completed ? "completed" : ""
                                                } ${active ? "current" : ""}`}
                                            key={step}
                                        >

                                            <div className="tracking-circle">
                                                {completed
                                                    ? "✓"
                                                    : index === 3
                                                        ? "🚚"
                                                        : ""}
                                            </div>

                                            <strong>
                                                {statusNames[step]}
                                            </strong>

                                            <p>
                                                {active
                                                    ? "Current Status"
                                                    : completed
                                                        ? "Completed"
                                                        : "Pending"}
                                            </p>

                                        </div>
                                    );
                                })}

                            </div>
                        )}

                        {/* Current Status */}
                        <div className="current-order-status">

                            <div className="current-status-icon">
                                {selectedOrder.orderStatus === "DELIVERED"
                                    ? "✓"
                                    : selectedOrder.orderStatus === "CANCELLED"
                                        ? "✕"
                                        : "🚚"}
                            </div>

                            <div>
                                <h6>
                                    {selectedOrder.orderStatus === "DELIVERED"
                                        ? "Your order has been delivered!"
                                        : selectedOrder.orderStatus === "CANCELLED"
                                            ? "Your order was cancelled"
                                            : `Your order is ${statusNames[selectedOrder.orderStatus]?.toLowerCase()}!`}
                                </h6>

                                <p>
                                    {selectedOrder.orderStatus === "DELIVERED"
                                        ? "Thank you for shopping with JHATPAT."
                                        : selectedOrder.orderStatus === "CANCELLED"
                                            ? "Please contact support if you need help."
                                            : "You can check your latest order status here."}
                                </p>
                            </div>

                        </div>

                        {/* Address */}
                        <div className="tracking-address">
                            <h6>⌖ Delivery Address</h6>

                            <strong>
                                {selectedOrder.shippingAddress?.fullName}
                            </strong>

                            <p>
                                {selectedOrder.shippingAddress?.house},{" "}
                                {selectedOrder.shippingAddress?.street},{" "}
                                {selectedOrder.shippingAddress?.landmark},{" "}
                                {selectedOrder.shippingAddress?.city},{" "}
                                {selectedOrder.shippingAddress?.state} -{" "}
                                {selectedOrder.shippingAddress?.pincode}
                            </p>

                            <p>
                                Phone: {selectedOrder.shippingAddress?.phone}
                            </p>
                        </div>

                        {/* Order Items */}
                        <div className="tracking-items">

                            <h6>
                                Order Items ({selectedOrder.orderItems?.length || 0})
                            </h6>

                            {selectedOrder.orderItems?.map((item, index) => (
                                <div className="tracking-item" key={index}>

                                    <div className="tracking-item-image">
                                        {item.image ? (
                                            <img
                                                src={getImage(item.image)}
                                                alt={item.name}
                                            />
                                        ) : (
                                            <span>🛒</span>
                                        )}
                                    </div>

                                    <div className="tracking-item-info">
                                        <strong>{item.name}</strong>
                                        <p>
                                            Qty: {item.quantity} × ₹{item.price}
                                        </p>
                                    </div>

                                    <strong>
                                        ₹{item.price * item.quantity}
                                    </strong>

                                </div>
                            ))}

                            <div className="tracking-total-row">
                                <span>Items Total</span>
                                <strong>₹{selectedOrder.itemsTotal}</strong>
                            </div>

                            <div className="tracking-total-row">
                                <span>Delivery Fee</span>
                                <strong>₹{selectedOrder.deliveryFee}</strong>
                            </div>

                            <div className="tracking-total-row grand-total">
                                <span>Total Amount</span>
                                <strong>₹{selectedOrder.totalAmount}</strong>
                            </div>

                        </div>

                        {/* Payment */}
                        <div className="tracking-payment">
                            <h6>Payment Details</h6>

                            <p>
                                Payment Method:
                                <strong>{selectedOrder.paymentMethod}</strong>
                            </p>

                            <p>
                                Payment Status:
                                <strong className={`payment-${selectedOrder.paymentStatus?.toLowerCase()}`}>
                                    {selectedOrder.paymentStatus}
                                </strong>
                            </p>
                        </div>

                        {/* Refresh */}
                        <button
                            className="refresh-my-orders"
                            onClick={getMyOrders}
                        >
                            ↻ Refresh Order Status
                        </button>

                    </div>
                )}

            </div>
        </div>
    );
};

export default ProtectedRouter(MyOrder, 'user')

