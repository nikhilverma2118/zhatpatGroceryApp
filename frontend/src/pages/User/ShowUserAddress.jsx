
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import ProtectedRouter from '../../components/common/ProtectedRouter'

const ShowUserAddress = () => {
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);

    const token = JSON.parse(localStorage.getItem("loginToken"));

    // Get All Addresses
    const getAddresses = async () => {
        try {
            const result = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/get-all-address`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setAddresses(result?.data?.data || []);
        } catch (error) {
            console.log("Get Addresses Error:", error);
        }
    };

    useEffect(() => {
        getAddresses();
    }, []);

    // Delete Address
    const deleteAddress = async (_id) => {

        const confirmDelete = window.confirm("Are you sure you want to delete this user?")
        if (!confirmDelete) {
            return
        }

        try {
            const result = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/delete-address`,
                {
                    data: { _id },
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (result.data.success) {
                alert(result.data.message)
                getAddresses()
            }
        } catch (error) {
            console.log("Delete Address Error:", error);
        }
    };

    return (
        <div className="my-addresses-page container-fluid p-4">

            {/* Header */}
            <div className="my-address-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div className="d-flex align-items-center gap-3">
                    <i className="bi bi-geo-alt-fill my-address-main-icon"></i>

                    <div>
                        <h4 className="my-address-title">My Addresses</h4>
                        <p className="my-address-subtitle mb-0">
                            Manage your delivery addresses
                        </p>
                    </div>
                </div>

                <div className="d-flex gap-2">
                    <Link to="/address" className="add-new-address-btn btn btn-outline-danger">
                        <i className="bi bi-plus-lg"></i>
                        Add New Address
                    </Link>

                    <Link to="/dashboard" className="add-new-address-btn btn btn-outline-danger">
                        Dashboard
                    </Link>
                </div>
            </div>

            {/* Address List */}
            <div className="my-address-list">

                {addresses.length === 0 ? (
                    <div className="no-address-box">
                        <i className="bi bi-geo-alt"></i>
                        <p>No addresses found</p>

                        <Link to="/address" className="add-new-address-btn btn btn-outline-danger">
                            <i className="bi bi-plus-lg"></i>
                            Add Address
                        </Link>
                    </div>
                ) : (
                    addresses.map((address) => (
                        <div className={`address-card`} key={address._id}>


                            {/* Details */}
                            <div className="address-card-details">

                                <span className={`address-badge ${address.label === "Home" ? "home-badge" : "other-badge"
                                    }`}>
                                    {address.label || "Home"}
                                </span>

                                <h6 className="address-person-name">
                                    {address.fullName}
                                </h6>

                                <p>
                                    <i className="bi bi-telephone-fill"></i>
                                    {address.phone}
                                </p>

                                <p>
                                    <i className="bi bi-house-fill"></i>
                                    {address.house}, {address.street}
                                    {address.landmark ? `, ${address.landmark}` : ""}
                                </p>

                                <p>
                                    <i className="bi bi-geo-alt-fill"></i>
                                    {address.city}, {address.state} - {address.pincode}
                                </p>
                            </div>

                            {/* Delete */}
                            <div className="address-card-action">
                                <button
                                    className="address-delete-btn"
                                    onClick={() => deleteAddress(address._id)}
                                >
                                    <i className="bi bi-trash3"></i>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ProtectedRouter(ShowUserAddress, 'user')
