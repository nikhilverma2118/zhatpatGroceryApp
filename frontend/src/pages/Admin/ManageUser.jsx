
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProtectedRouter from '../../components/common/ProtectedRouter'
import axios from 'axios'
import Swal from 'sweetalert2'

const ManageUser = () => {

    const token = JSON.parse(localStorage.getItem('loginToken'))
    const [search, setSearch] = useState('')
    const [userData, setUserData] = useState([])

    // Pagination
    const [page, setPage] = useState(1)
    const usersPerPage = 8

    const getUser = async () => {
        const result = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/get-user`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        setUserData(result?.data?.data || [])
    }

    useEffect(() => {
        getUser()
    }, [])

    const blockUser = async (_id) => {

        const confirmDelete = await Swal.fire({
            title: "Are you sure?",
            text: "Are you sure you want to delete this user?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ea1627",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, Delete"
        })

        if (!confirmDelete.isConfirmed) {
            return
        }

        try {
            const result = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/delete-user/${_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (result.data.success == true) {
                Swal.fire({
                    title: "Success!",
                    text: "User Deleted Successfully",
                    icon: "success",
                    confirmButtonColor: "#ea1627"
                })

                console.log(result.data.message)
                getUser()
            }

        } catch (error) {
            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "Something went wrong",
                icon: "error",
                confirmButtonColor: "#ea1627"
            })
        }
    }

    //=> Search User
    const filteredUser = userData.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    )

    // Pagination Logic
    const totalPages = Math.ceil(filteredUser.length / usersPerPage)
    const indexOfLastUser = page * usersPerPage
    const indexOfFirstUser = indexOfLastUser - usersPerPage
    const currentUsers = filteredUser.slice(indexOfFirstUser, indexOfLastUser)

    return (

        <div className="products-page">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                <div className="d-flex align-items-center gap-3">
                    <div className="text-center  mb-4">
                        <img
                            src="/logo.png"
                            alt="JHATPAT"
                            className="admin-logo"
                        />
                    </div>
                </div>

                <h4 className="fw-bold mb-0">
                    All Users
                </h4>

                <Link
                    to="/admin-dashboard"
                    className="btn btn-outline-danger btn-sm"
                >
                    ← Dashboard
                </Link>

            </div>

            {/* Search */}
            <div className="mb-3">

                <input
                    type="text"
                    className="form-control product-search"
                    placeholder="🔍 Search User..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setPage(1)
                    }}
                />

            </div>

            {/* User Table */}
            <div className="table-responsive product-table-wrapper">
                <table className="table align-middle product-table mb-0">
                    <thead className='text-center'>
                        <tr>
                            <th>S.N</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Role</th>
                            <th>Action</th>
                        </tr>

                    </thead>

                    <tbody className='text-center'>

                        {currentUsers.length > 0 ? (
                            currentUsers.map((item, index) => (

                                <tr key={item.id}>

                                    <td className="fw-semibold">
                                        {indexOfFirstUser + index + 1}
                                    </td>

                                    <td className="fw-semibold">
                                        {item.name}
                                    </td>

                                    <td>
                                        {item.email}
                                    </td>

                                    <td>
                                        ₹{item.phone}
                                    </td>

                                    <td>
                                        {item.role}
                                    </td>

                                    <td>
                                        <span onClick={() => blockUser(item._id)} className="badge btn bg-danger-subtle text-danger">
                                            Block Users
                                        </span>
                                    </td>

                                </tr>

                            ))

                        ) : (

                            <tr>
                                <td
                                    colSpan="7"
                                    className="text-center py-4"
                                >
                                    No User Found
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4">

                    <p className="mb-0">
                        Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, filteredUser.length)} of {filteredUser.length} users
                    </p>

                    <div className="d-flex gap-2">

                        <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </button>

                        <span className="btn btn-danger btn-sm">
                            {page} / {totalPages}
                        </span>

                        <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={page === totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </button>

                    </div>

                </div>
            )}

        </div>

    )

}

export default ProtectedRouter(ManageUser, 'admin')
