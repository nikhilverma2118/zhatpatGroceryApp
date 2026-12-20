import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import ProtectedRouter from "../../components/common/ProtectedRouter";
import { useCart } from "../../context/CartContext";
import Swal from "sweetalert2";

// API URL: http://localhost:9000 OR http://localhost:9000/api
const BASE_URL = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "");
const API = BASE_URL.endsWith("/api") ? BASE_URL : `${BASE_URL}/api`;

const Checkout = () => {

  const { cartItems, fetchCart } = useCart();

  const storedToken = localStorage.getItem("loginToken");
  const token = storedToken
    ? (() => {
      try {
        return JSON.parse(storedToken);
      } catch {
        return storedToken;
      }
    })()
    : null;

  const navigate = useNavigate();

  const [address, setAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [loading, setLoading] = useState(false);

  const requestId = useRef(null);

  const deliveryFee = 20;

  // Calculate total
  const itemsTotal = cartItems.reduce((total, item) => {
    return total +
      Number(item.productId?.price || 0) *
      Number(item.quantity || 0);
  }, 0);

  const totalAmount = itemsTotal + deliveryFee;

  // Fetch Cart
  useEffect(() => {
    fetchCart();
  }, []);

  // Fetch Latest Address
  useEffect(() => {

    const getAddress = async () => {
      try {
        const result = await axios.get(
          `${API}/get-latest-address`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (result.data.success) {
          setAddress(result.data.data || null);
        }

      } catch (error) {
        console.log("Address error:", error);
      }
    };

    getAddress();

  }, []);

  // Place Order
  const placeOrder = async () => {

    if (loading) return;

    if (!address?._id) {

      Swal.fire({
        title: "Address Required!",
        text: "Please select delivery address",
        icon: "warning",
        confirmButtonColor: "#ea1627"
      });

      return;
    }

    if (!cartItems.length) {

      Swal.fire({
        title: "Cart Empty!",
        text: "Your cart is empty",
        icon: "warning",
        confirmButtonColor: "#ea1627"
      });

      return;
    }

    // Razorpay SDK check
    if (paymentMethod !== "Cash on Delivery" && !window.Razorpay) {

      Swal.fire({
        title: "Error!",
        text: "Razorpay SDK not loaded",
        icon: "error",
        confirmButtonColor: "#ea1627"
      });

      return;
    }

    try {

      setLoading(true);

      // Generate unique request ID
      if (!requestId.current) {
        requestId.current = crypto.randomUUID();
      }

      // Backend payment method
      const backendPaymentMethod =
        paymentMethod === "Cash on Delivery"
          ? "COD"
          : "ONLINE";

      // Create Order API
      const result = await axios.post(
        `${API}/create-order`,
        {
          addressId: address._id,
          paymentMethod: backendPaymentMethod,
          checkoutRequestId: requestId.current,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!result.data.success) {
        throw new Error(result.data.message);
      }

      const data = result.data.data;

      // COD Order
      if (backendPaymentMethod === "COD") {

        requestId.current = null;

        await fetchCart();

        await Swal.fire({
          title: "Order Placed!",
          text: result.data.message || "Your COD order has been placed successfully.",
          icon: "success",
          confirmButtonText: "View Orders",
          confirmButtonColor: "#ea1627"
        });

        navigate("/myorder");

        return;
      }

      // Already Paid Order
      if (data.paymentStatus === "PAID") {

        requestId.current = null;

        await fetchCart();

        await Swal.fire({
          title: "Payment Successful!",
          text: "Your order has been paid successfully.",
          icon: "success",
          confirmButtonText: "View Orders",
          confirmButtonColor: "#ea1627"
        });

        navigate("/myorder");

        return;
      }

      // Validate Razorpay order response
      if (!data.key || !data.razorpayOrderId || !data.amount) {
        throw new Error("Invalid Razorpay order response");
      }

      // Razorpay Checkout Options
      const options = {

        key: data.key,

        amount: data.amount,

        currency: data.currency || "INR",

        name: "JHATPAT",

        description: "Grocery Order",

        order_id: data.razorpayOrderId,

        handler: async function (response) {

          try {

            // Verify Payment API
            const verify = await axios.post(
              `${API}/verify-payment`,
              {
                attemptId: data.attemptId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (verify.data.success) {

              requestId.current = null;

              await fetchCart();

              await Swal.fire({
                title: "Payment Successful!",
                text: verify.data.message || "Your order has been placed successfully.",
                icon: "success",
                confirmButtonText: "View Orders",
                confirmButtonColor: "#ea1627"
              });

              navigate("/myorder");

            } else {

              Swal.fire({
                title: "Verification Failed!",
                text: verify.data.message || "Payment verification failed",
                icon: "error",
                confirmButtonColor: "#ea1627"
              });

            }

          } catch (error) {

            console.log("Verification error:", error);

            Swal.fire({
              title: "Verification Pending!",
              text:
                error.response?.data?.message ||
                "Payment verification pending. Check My Orders.",
              icon: "warning",
              confirmButtonColor: "#ea1627"
            });

          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },

        theme: {
          color: "#ea1627",
        },
      };

      const razorpay = new window.Razorpay(options);

      // Payment Failed Event
      razorpay.on("payment.failed", function (response) {

        console.log("Payment failed:", response.error);

        setLoading(false);

        Swal.fire({
          title: "Payment Failed!",
          text: response.error?.description || "Payment failed. Please try again.",
          icon: "error",
          confirmButtonColor: "#ea1627"
        });

      });

      // Open Razorpay
      razorpay.open();

    } catch (error) {

      console.log("Order error:", error);

      setLoading(false);

      Swal.fire({
        title: "Order Failed!",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to place order",
        icon: "error",
        confirmButtonColor: "#ea1627"
      });
    }
  };

  return (

    <div className="checkout-page container-fluid">

      {/* Header */}
      <header className="checkout-header">

        <Link to="/cart" className="checkout-back">
          <i className="bi bi-arrow-left"></i>
        </Link>

        <h5>Checkout</h5>

      </header>

      <div className="checkout-content row">

        {/* Left Side */}
        <div className="col-12 col-lg-7">

          {/* Delivery Address */}
          <div className="checkout-box">

            <h5>Delivery Address</h5>

            <div className="checkout-address">

              {address?._id ? (

                <div className="checkout-address-info">

                  <i className="bi bi-geo-alt"></i>

                  <div className="checkout-address-details">

                    <strong>
                      {address.label || "Home"}
                    </strong>

                    <p>{address.fullName}</p>

                    <p>{address.phone}</p>

                    <p>
                      {address.house}, {address.street}
                    </p>

                    <p>
                      {address.landmark &&
                        `${address.landmark}, `}
                      {address.city}, {address.state}
                    </p>

                    <p>PIN: {address.pincode}</p>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${address.house}, ${address.street}, ${address.landmark || ""}, ${address.city}, ${address.state}, ${address.pincode}, India`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="checkout-map-link"
                    >
                      View on Map
                    </a>

                  </div>

                </div>

              ) : (

                <p>No address selected</p>

              )}

              <Link to="/address" className="checkout-change">
                Change
              </Link>

            </div>

          </div>

          {/* Payment Method */}
          <div className="checkout-box">

            <h5>Payment Method</h5>

            <div className="checkout-payment-list">

              {["UPI", "Card", "Cash on Delivery"].map((method) => (

                <label
                  className="checkout-payment-option"
                  key={method}
                >

                  <input
                    type="radio"
                    name="payment"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => {
                      setPaymentMethod(method);
                      requestId.current = null;
                    }}
                  />

                  <span className="checkout-radio"></span>

                  <span>{method}</span>

                </label>

              ))}

            </div>

          </div>

        </div>

        {/* Right Side */}
        <div className="col-12 col-lg-5">

          {/* Order Summary */}
          <div className="checkout-box checkout-summary">

            <h5>Order Summary</h5>

            {cartItems.map((item) => (

              <div
                className="checkout-summary-row"
                key={item._id}
              >

                <span>
                  {item.productId?.name} × {item.quantity}
                </span>

                <span>
                  ₹
                  {Number(item.productId?.price || 0) *
                    item.quantity}
                </span>

              </div>

            ))}

            <hr />

            <div className="checkout-summary-row">
              <span>Items ({cartItems.length})</span>
              <span>₹{itemsTotal}</span>
            </div>

            <div className="checkout-summary-row">
              <span>Delivery Fee</span>
              <span>₹{deliveryFee}</span>
            </div>

            <div className="checkout-summary-row checkout-grand-total">
              <span>Total</span>
              <span>₹{totalAmount}</span>
            </div>

            <button
              className="checkout-place-btn"
              onClick={placeOrder}
              disabled={
                loading ||
                !address?._id ||
                !cartItems.length
              }
            >
              {loading
                ? "Processing..."
                : `Place Order · ₹${totalAmount}`
              }
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ProtectedRouter(Checkout, "user");
