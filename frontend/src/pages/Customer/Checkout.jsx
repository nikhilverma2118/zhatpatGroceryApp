
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import ProtectedRouter from "../../components/common/ProtectedRouter";
import { useCart } from "../../context/CartContext";

const Checkout = () => {

  // Fetch Cart Data from Backend Using Context
  const { cartItems, setCartItems, fetchCart } = useCart();
  const token = JSON.parse(localStorage.getItem("loginToken"));


  const [address, setAddress] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("UPI");

  const navigate = useNavigate();
  const deliveryFee = 20;

  // Get Cart Items
  useEffect(() => {
    fetchCart();
  }, []);

  // Get Delivery Address
  useEffect(() => {
    const getAddress = async () => {
      try {
        const result = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/get-latest-address`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (result?.data?.success) {
          setAddress(result?.data?.data || []);
        }


      } catch (error) {
        console.log("Address error:", error);
      }
    };

    getAddress();
  }, []);

  // Payment Methods
  const paymentMethods = ["UPI", "Card", "Cash on Delivery"];

  // Order Summary Calculation
  const itemsTotal = cartItems.reduce((total, item) => {
    return total + (Number(item.productId?.price) || 0) * item.quantity;
  }, 0);

  const totalAmount = itemsTotal + deliveryFee;

  // Place Order
  const placeOrder = () => {
    console.log({
      paymentMethod,
      addressId: address?._id,
    });

    // Place Order API will be connected later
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

              {address ? (
                <>
                  <div className="checkout-address-info">
                    <i className="bi bi-geo-alt"></i>

                    <div className="checkout-address-details">
                      <strong>{address.label || "Home"}</strong>

                      <p>{address.fullName}</p>
                      <p>{address.phone}</p>

                      <p>
                        {address.house}, {address.street}
                      </p>

                      <p>
                        {address.landmark && `${address.landmark}, `}
                        {address.city}, {address.state}
                      </p>

                      <p>PIN: {address.pincode}</p>

                      {/* Open Google Maps */}
                      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address.house}, ${address.street}, ${address.landmark || ""}, ${address.city}, ${address.state}, ${address.pincode}, India`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="checkout-map-link"
                      >
                        View on Map
                      </a>
                    </div>
                  </div>
                </>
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
              {paymentMethods.map((method) => (
                <label
                  className="checkout-payment-option"
                  key={method}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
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
                  ₹{(item.productId?.price || 0) * item.quantity}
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
              disabled={cartItems.length === 0 || !address}
            >
              Place Order · ₹{totalAmount}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProtectedRouter(Checkout, "user");
