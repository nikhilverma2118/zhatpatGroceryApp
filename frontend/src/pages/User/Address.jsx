import React from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import ProtectedRouter from '../../components/common/ProtectedRouter'
import Swal from "sweetalert2";


const schema = yup.object({
    label: yup.string().required("Please select address type"),
    fullName: yup.string().trim().required("Full name is required"),
    phone: yup.string().matches(/^[6-9]\d{9}$/, "Enter valid 10-digit mobile number").required("Phone number is required"),
    house: yup.string().trim().required("House / Flat number is required"),
    street: yup.string().trim().required("Street / Area is required"),
    landmark: yup.string(),
    city: yup.string().trim().required("City is required"),
    state: yup.string().required("State is required"),
    pincode: yup.string().matches(/^\d{6}$/, "Enter valid 6-digit pincode").required("Pincode is required"),
});

const Address = () => {
    const navigate = useNavigate();
    const token = JSON.parse(localStorage.getItem("loginToken"));

    const { register, handleSubmit, reset, formState: { errors }, } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            label: "Home",
            fullName: "",
            phone: "",
            house: "",
            street: "",
            landmark: "",
            city: "",
            state: "Uttar Pradesh",
            pincode: "",
        },
    });

    // Save Address
    const onSubmit = async (data) => {
        try {
            const result = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/add-address`, data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (result?.data?.success) {
                await Swal.fire({
                    title: "Success!",
                    text: result?.data?.message || "Address saved successfully",
                    icon: "success",
                    confirmButtonColor: "#ea1627"
                });

                reset()
                navigate("/dashboard");
            }

        } catch (error) {
            await Swal.fire({
                title: "Error!",
                text: error?.response?.data?.message || "Something went wrong",
                icon: "error",
                confirmButtonColor: "#ea1627"
            });
        }
    };

    return (

        <div className="container-fluid p-4 main-address-page">
            <div className="add-address-page text-white p-3 p-md-4 rounded-4">

                <form onSubmit={handleSubmit(onSubmit)}>

                    {/* Heading */}
                    <div className="add-address-title d-flex align-items-center justify-content-between gap-3 mb-4">
                        <div className="d-flex align-items-center gap-3">
                            <i className="bi bi-house-door-fill"></i>
                            <h4 className="mb-0 fw-bold">Add Delivery Address</h4>
                        </div>

                        <div>
                            <Link to='/dashboard' className="text-decoration-none btn btn-outline-danger">
                                Dashboard
                            </Link>
                        </div>

                    </div>

                    <div className="row g-3">

                        {/* Label */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                Label <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-house-fill"></i>

                                <select {...register("label")} className="form-select address-input bg-transparent text-white border-0 shadow-none">
                                    <option className="bg-black text-white" value="Home">Home</option>
                                    <option className="bg-black text-white" value="Office">Office</option>
                                    <option className="bg-black text-white" value="Other">Other</option>
                                </select>
                            </div>

                            <p className="address-error">{errors.label?.message}</p>
                        </div>

                        {/* Full Name */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                Full Name <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-person-fill"></i>

                                <input
                                    {...register("fullName")}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="Enter full name"
                                />
                            </div>

                            <p className="address-error">{errors.fullName?.message}</p>
                        </div>

                        {/* Phone */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                Phone Number <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-telephone-fill"></i>

                                <input
                                    {...register("phone")}
                                    type="tel"
                                    maxLength={10}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="Enter mobile number"
                                />
                            </div>

                            <p className="address-error">{errors.phone?.message}</p>
                        </div>

                        {/* House */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                House / Flat No. <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-house"></i>

                                <input
                                    {...register("house")}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="House / Flat number"
                                />
                            </div>

                            <p className="address-error">{errors.house?.message}</p>
                        </div>

                        {/* Street */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                Street / Area <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-signpost-2-fill"></i>

                                <input
                                    {...register("street")}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="Street / Area"
                                />
                            </div>

                            <p className="address-error">{errors.street?.message}</p>
                        </div>

                        {/* Landmark */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                Landmark (Optional)
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-geo-alt-fill"></i>

                                <input
                                    {...register("landmark")}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="Nearby landmark"
                                />
                            </div>

                            <p className="address-error">{errors.landmark?.message}</p>
                        </div>

                        {/* City */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                City <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-buildings-fill"></i>

                                <input
                                    {...register("city")}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="Enter city"
                                />
                            </div>

                            <p className="address-error">{errors.city?.message}</p>
                        </div>

                        {/* State */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                State <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-geo-alt-fill"></i>

                                <select {...register("state")} className="form-select address-input bg-transparent text-white border-0 shadow-none">
                                    <option className="bg-black text-white" value="Uttar Pradesh">Uttar Pradesh</option>
                                    <option className="bg-black text-white" value="Delhi">Delhi</option>
                                    <option className="bg-black text-white" value="Bihar">Bihar</option>
                                    <option className="bg-black text-white" value="Madhya Pradesh">Madhya Pradesh</option>
                                    <option className="bg-black text-white" value="Rajasthan">Rajasthan</option>
                                    <option className="bg-black text-white" value="Maharashtra">Maharashtra</option>
                                    <option className="bg-black text-white" value="Other">Other</option>
                                </select>
                            </div>

                            <p className="address-error">{errors.state?.message}</p>
                        </div>

                        {/* Pincode */}
                        <div className="col-12 col-md-6">
                            <label className="address-label">
                                Pincode <span>*</span>
                            </label>

                            <div className="address-input-wrap bg-transparent border border-secondary rounded-3 d-flex align-items-center gap-2 px-3">
                                <i className="bi bi-envelope-fill"></i>

                                <input
                                    {...register("pincode")}
                                    type="text"
                                    maxLength={6}
                                    className="form-control address-input bg-transparent text-white border-0 shadow-none"
                                    placeholder="6-digit pincode"
                                />
                            </div>

                            <p className="address-error">{errors.pincode?.message}</p>
                        </div>

                        {/* Save */}
                        <div className="col-12 mt-3">
                            <button
                                type="submit"
                                className="btn w-100 rounded-4 py-3 fw-bold  address-save-btn btn-outline-danger"
                            >
                                <i className="bi bi-floppy-fill me-2"></i>
                                Save Address
                            </button>
                        </div>

                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProtectedRouter(Address, 'user')


