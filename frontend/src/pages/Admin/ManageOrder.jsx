
import ProtectedRouter from "../../components/common/ProtectedRouter";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

const API = import.meta.env.VITE_API_BASE_URL;

const filters = [
    "All",
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED"
];

const statusName = {
    CONFIRMED: "Confirmed",
    PROCESSING: "Processing",
    PACKED: "Packed",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled"
};

const statusOptions = [
    "PROCESSING",
    "PACKED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED"
];

const steps = [
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "OUT_FOR_DELIVERY",
    "DELIVERED"
];

const ManageOrder = () => {

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [status, setStatus] = useState("All");
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    const [updating, setUpdating] = useState(false);

    const token = JSON.parse(localStorage.getItem("loginToken"));

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // Get Orders
    const getOrders = async () => {
        try {
            const res = await axios.get(
                `${API}/api/admin/orders`,
                {
                    params: { page, status },
                    headers
                }
            );

            if (res.data.success) {
                setOrders(res.data.data);
                setTotalOrders(res.data.totalOrders);
                setTotalPages(res.data.totalPages || 1);

                if (selectedOrder) {
                    const updatedOrder = res.data.data.find(
                        item => item._id === selectedOrder._id
                    );

                    if (updatedOrder) {
                        setSelectedOrder(updatedOrder);
                    }
                }
            }

        } catch (error) {
            console.log("Get Orders Error:", error);
        }
    };

    useEffect(() => {
        getOrders();
    }, [page, status]);

    // Update Order Status
    const updateStatus = async (order, newStatus) => {

        if (!order || updating || order.orderStatus === newStatus) {
            return;
        }

        try {
            setUpdating(true);

            const res = await axios.patch(
                `${API}/api/admin/update-orders-status/${order._id}/status`,
                { orderStatus: newStatus },
                { headers }
            );

            if (res.data.success) {

                Swal.fire({
                    title: "Success!",
                    text: res.data.message || "Order status updated successfully",
                    icon: "success",
                    confirmButtonColor: "#ea1627"
                });

                // Update table data immediately
                setOrders(prev =>
                    prev.map(item =>
                        item._id === order._id
                            ? res.data.data
                            : item
                    )
                );

                // Update sidebar data
                setSelectedOrder(res.data.data);

                // Refresh list according to selected filter
                await getOrders();
            }

        } catch (error) {

            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "Status update failed",
                icon: "error",
                confirmButtonColor: "#ea1627"
            });

        } finally {
            setUpdating(false);
        }
    };

    const changeFilter = (value) => {
        setStatus(value);
        setPage(1);
        setSelectedOrder(null);
    };

    const getStatusClass = (value) => {
        return value?.toLowerCase().replaceAll("_", "-");
    };

    // Search current page orders
    const filteredOrders = orders.filter(order => {
        const value = search.toLowerCase();

        return (
            order._id?.toLowerCase().includes(value) ||
            order.shippingAddress?.fullName?.toLowerCase().includes(value) ||
            order.shippingAddress?.phone?.includes(value)
        );
    });

    const currentStep = steps.indexOf(selectedOrder?.orderStatus);

    return (
        <div className="admin-orders">

            {/* Header */}
            <div className="admin-order-heading d-flex justify-content-between">

                <div>
                    <h3>Order Management</h3>
                    <p>Manage customer orders and update delivery status</p>
                </div>

                <div>
                    <Link
                        to="/admin-dashboard"
                        className="btn btn-outline-danger btn-sm"
                    >
                        ← Dashboard
                    </Link>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="row g-3 order-summary">

                <div className="col-6 col-lg-3">
                    <div className="order-stat total">
                        <div className="stat-icon">🛒</div>
                        <div>
                            <span>Total Orders</span>
                            <h3>{totalOrders}</h3>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-lg-3">
                    <div className="order-stat delivered">
                        <div className="stat-icon">✓</div>
                        <div>
                            <span>Delivered</span>
                            <h3>—</h3>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-lg-3">
                    <div className="order-stat progress">
                        <div className="stat-icon">◷</div>
                        <div>
                            <span>In Progress</span>
                            <h3>—</h3>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-lg-3">
                    <div className="order-stat cancelled">
                        <div className="stat-icon">✕</div>
                        <div>
                            <span>Cancelled</span>
                            <h3>—</h3>
                        </div>
                    </div>
                </div>

            </div>

            {/* Filters */}
            <div className="order-filter-list">
                {filters.map(item => (
                    <button
                        key={item}
                        className={status === item ? "active" : ""}
                        onClick={() => changeFilter(item)}
                    >
                        {item === "All" ? "All" : statusName[item]}
                    </button>
                ))}
            </div>

            {/* Main Layout */}
            <div className="order-main-layout">

                {/* Orders Table */}
                <div className="order-table-box">

                    <div className="order-table-header">
                        <div className="order-search">
                            <span>⌕</span>
                            <input
                                type="text"
                                placeholder="Search by Order ID, User or Phone..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <button
                            className="refresh-btn"
                            onClick={getOrders}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    <div className="table-responsive">
                        <table className="table order-list-table">

                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.length > 0 ? (
                                    filteredOrders.map(order => (
                                        <tr
                                            key={order._id}
                                            onClick={() => setSelectedOrder(order)}
                                            className={
                                                selectedOrder?._id === order._id
                                                    ? "active-order"
                                                    : ""
                                            }
                                        >
                                            <td>
                                                #{order._id.slice(-6).toUpperCase()}
                                            </td>

                                            <td>
                                                {order.shippingAddress?.fullName}
                                            </td>

                                            <td>₹{order.totalAmount}</td>

                                            <td>
                                                <span className={`payment-tag ${order.paymentMethod === "COD"
                                                    ? "cod"
                                                    : order.paymentStatus?.toLowerCase()
                                                    }`}>
                                                    {order.paymentMethod === "COD"
                                                        ? "COD"
                                                        : order.paymentStatus}
                                                </span>
                                            </td>

                                            <td onClick={e => e.stopPropagation()}>
                                                <select
                                                    className={`status-select ${getStatusClass(order.orderStatus)}`}
                                                    value={order.orderStatus}
                                                    disabled={updating}
                                                    onChange={e =>
                                                        updateStatus(order, e.target.value)
                                                    }
                                                >
                                                    <option value={order.orderStatus}>
                                                        {statusName[order.orderStatus] || order.orderStatus}
                                                    </option>

                                                    {statusOptions
                                                        .filter(item => item !== order.orderStatus)
                                                        .map(item => (
                                                            <option key={item} value={item}>
                                                                {statusName[item]}
                                                            </option>
                                                        ))}
                                                </select>
                                            </td>

                                            <td>
                                                <button
                                                    className="view-order-btn"
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        setSelectedOrder(order);
                                                    }}
                                                >
                                                    ⋯
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-4">
                                            No Orders Found
                                        </td>
                                    </tr>
                                )}
                            </tbody>

                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="order-pagination">
                        <span>
                            Showing {orders.length} of {totalOrders} orders
                        </span>

                        <div className="pagination-buttons">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(page - 1)}
                            >
                                ‹
                            </button>

                            <button className="current-page">
                                {page}
                            </button>

                            <span>of {totalPages}</span>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                ›
                            </button>
                        </div>
                    </div>

                </div>

                {/* Sidebar */}
                {selectedOrder && (
                    <>
                        <div
                            className="order-sidebar-overlay"
                            onClick={() => setSelectedOrder(null)}
                        />

                        <div className="order-details-sidebar">

                            <div className="details-heading">
                                <h5>⬡ Order Details</h5>

                                <button onClick={() => setSelectedOrder(null)}>
                                    ✕
                                </button>
                            </div>

                            <span className="details-order-id">
                                #{selectedOrder._id.slice(-6).toUpperCase()}
                            </span>

                            {/* Customer */}
                            <div className="details-customer">
                                <div className="customer-icon">
                                    {selectedOrder.shippingAddress?.fullName?.charAt(0)}
                                </div>

                                <div>
                                    <h6>{selectedOrder.shippingAddress?.fullName}</h6>
                                    <p>☎ +91 {selectedOrder.shippingAddress?.phone}</p>
                                </div>
                            </div>

                            {/* Order Information */}
                            <div className="details-info">
                                <p>
                                    <span>Order Amount:</span>
                                    <strong>₹{selectedOrder.totalAmount}</strong>
                                </p>

                                <p>
                                    <span>Payment Status:</span>
                                    <strong className={`payment-text ${selectedOrder.paymentStatus?.toLowerCase()}`}>
                                        {selectedOrder.paymentStatus}
                                    </strong>
                                </p>

                                <p>
                                    <span>Payment Method:</span>
                                    <strong>
                                        {selectedOrder.paymentMethod === "ONLINE"
                                            ? "UPI / Razorpay"
                                            : "Cash on Delivery"}
                                    </strong>
                                </p>

                                <p>
                                    <span>Order Date:</span>
                                    <strong>
                                        {new Date(selectedOrder.createdAt).toLocaleString("en-IN")}
                                    </strong>
                                </p>
                            </div>

                            {/* Address */}
                            <div className="details-address">
                                <h6>Delivery Address</h6>
                                <p>
                                    {selectedOrder.shippingAddress?.house},{" "}
                                    {selectedOrder.shippingAddress?.street},{" "}
                                    {selectedOrder.shippingAddress?.landmark},{" "}
                                    {selectedOrder.shippingAddress?.city},{" "}
                                    {selectedOrder.shippingAddress?.state} -{" "}
                                    {selectedOrder.shippingAddress?.pincode}
                                </p>
                            </div>

                            {/* Order Items */}
                            <div className="details-items">
                                <h6>Order Items</h6>

                                {selectedOrder.orderItems?.map((item, index) => (
                                    <div className="details-item" key={index}>
                                        <div>
                                            <strong>{item.name}</strong>
                                            <p>{item.quantity} × ₹{item.price}</p>
                                        </div>

                                        <strong>
                                            ₹{item.price * item.quantity}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            {/* Timeline */}
                            <div className="details-timeline">
                                <h6>Delivery Status</h6>

                                {steps.map((step, index) => {
                                    const completed =
                                        currentStep >= index &&
                                        selectedOrder.orderStatus !== "CANCELLED";

                                    return (
                                        <div className="timeline-row" key={step}>
                                            <div className={
                                                completed
                                                    ? "timeline-circle done"
                                                    : "timeline-circle"
                                            }>
                                                {completed ? "✓" : ""}
                                            </div>

                                            <div>
                                                <strong>{statusName[step]}</strong>
                                                <p>
                                                    {completed ? "Completed" : "Pending"}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}

                                {selectedOrder.orderStatus === "CANCELLED" && (
                                    <p className="cancel-text">Order Cancelled</p>
                                )}
                            </div>

                            {/* Admin Actions */}
                            <div className="details-actions">

                                {selectedOrder.orderStatus === "CONFIRMED" && (
                                    <button
                                        className="action-blue"
                                        disabled={updating}
                                        onClick={() => updateStatus(selectedOrder, "PROCESSING")}
                                    >
                                        Start Processing
                                    </button>
                                )}

                                {selectedOrder.orderStatus === "PROCESSING" && (
                                    <button
                                        className="action-green"
                                        disabled={updating}
                                        onClick={() => updateStatus(selectedOrder, "PACKED")}
                                    >
                                        ✓ Mark Packed
                                    </button>
                                )}

                                {selectedOrder.orderStatus === "PACKED" && (
                                    <button
                                        className="action-blue"
                                        disabled={updating}
                                        onClick={() => updateStatus(selectedOrder, "OUT_FOR_DELIVERY")}
                                    >
                                        🚚 Mark Out for Delivery
                                    </button>
                                )}

                                {selectedOrder.orderStatus === "OUT_FOR_DELIVERY" && (
                                    <button
                                        className="action-green"
                                        disabled={updating}
                                        onClick={() => updateStatus(selectedOrder, "DELIVERED")}
                                    >
                                        ✓ Mark Delivered
                                    </button>
                                )}

                                {!["DELIVERED", "CANCELLED"].includes(selectedOrder.orderStatus) && (
                                    <button
                                        className="action-red"
                                        disabled={updating}
                                        onClick={() => {
                                            Swal.fire({
                                                title: "Are you sure?",
                                                text: "You want to cancel this order?",
                                                icon: "warning",
                                                showCancelButton: true,
                                                confirmButtonColor: "#ea1627",
                                                cancelButtonColor: "#6c757d",
                                                confirmButtonText: "Yes, Cancel Order",
                                                cancelButtonText: "No"
                                            }).then((result) => {
                                                if (result.isConfirmed) {
                                                    updateStatus(selectedOrder, "CANCELLED");
                                                }
                                            });
                                        }}
                                    >
                                        ✕ Cancel Order
                                    </button>
                                )}

                            </div>

                        </div>
                    </>
                )}

            </div>
        </div>
    );
};

export default ProtectedRouter(ManageOrder, "admin");
