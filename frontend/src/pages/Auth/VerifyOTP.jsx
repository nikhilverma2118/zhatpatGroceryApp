
import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import PublicRouter from "../../components/common/PublicRouter";

const VerifyOTP = () => {

    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email;

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Verify OTP
    const verifyOTP = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");

        if (otp.length !== 6) {
            setError("Please enter 6 digit OTP");
            return;
        }

        try {

            setLoading(true);

            const res = await axios.post(
                "http://localhost:9000/api/verify-otp",
                {
                    email,
                    otp
                }
            );

            if (res?.data?.success === true) {

                const token = res?.data?.token;
                const role = res?.data?.data?.role;

                // Save token and role
                localStorage.setItem(
                    "loginToken",
                    JSON.stringify(token)
                );

                localStorage.setItem(
                    "role",
                    JSON.stringify(role)
                );

                setOtp("");

                // Dashboard redirect
                if (role === "admin") {
                    navigate("/admin-dashboard");
                }
                else {
                    navigate("/dashboard");
                }

            }

        } catch (error) {

            setError(
                error?.response?.data?.message || "OTP verification failed"
            );

        } finally {

            setLoading(false);

        }
    };


    // Resend OTP
    const resendOTP = async () => {

        try {

            setError("");
            setMessage("");
            setResending(true);

            const res = await axios.post(
                "http://localhost:9000/api/resend-otp",
                {
                    email
                }
            );

            if (res?.data?.success === true) {
                setMessage("New OTP sent successfully");
                setOtp("");
            }

        } catch (error) {

            setError(
                error?.response?.data?.message || "Unable to resend OTP"
            );

        } finally {

            setResending(false);

        }
    };


    // Email missing
    if (!email) {
        return (
            <div className="register-page d-flex align-items-center justify-content-center py-3 px-3">

                <div className="register-card p-4 rounded-4 text-center">

                    <h5 className="text-light">
                        Login session expired
                    </h5>

                    <Link to="/login" className="login-link">
                        Go to Login
                    </Link>

                </div>

            </div>
        );
    }


    return (

        <div className="register-page d-flex align-items-center justify-content-center py-3 px-3">

            <div className="container">

                <div className="row justify-content-center">

                    <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">

                        <div className="register-card p-3 p-md-5 rounded-4 shadow-lg">

                            <h2 className="text-center fw-bold mb-2">
                                VERIFY OTP
                            </h2>

                            <p className="text-center text-light mb-2">
                                Enter the OTP sent to your email
                            </p>

                            <p className="text-center text-light mb-4">
                                {email}
                            </p>

                            <form onSubmit={verifyOTP}>

                                {/* OTP Input */}
                                <div className="mb-3">

                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength="6"
                                        placeholder="Enter 6 Digit OTP"
                                        className="form-control text-light text-center"
                                        value={otp}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, "");
                                            setOtp(value);
                                        }}
                                    />

                                </div>

                                {/* Error */}
                                {error && (
                                    <p className="text-danger text-center">
                                        {error}
                                    </p>
                                )}

                                {/* Success */}
                                {message && (
                                    <p className="text-success text-center">
                                        {message}
                                    </p>
                                )}

                                {/* Verify Button */}
                                <button
                                    type="submit"
                                    className="btn register-btn w-100 py-2 fw-semibold text-light"
                                    disabled={loading || otp.length !== 6}
                                >
                                    {loading ? "Verifying..." : "Verify OTP"}
                                </button>

                            </form>

                            {/* Resend OTP */}
                            <div className="text-center mt-4">

                                <p className="text-light mb-2">
                                    Didn't receive OTP?
                                </p>

                                <button
                                    type="button"
                                    className="btn login-link fw-semibold text-light"
                                    onClick={resendOTP}
                                    disabled={resending}
                                >
                                    {resending ? "Sending..." : "Resend OTP"}
                                </button>

                            </div>

                            <p className="text-center mt-3 mb-0">

                                <Link
                                    to="/login"
                                    className="login-link"
                                >
                                    Back to Login
                                </Link>

                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default PublicRouter(VerifyOTP);
