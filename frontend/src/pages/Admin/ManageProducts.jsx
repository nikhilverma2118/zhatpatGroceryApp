import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import ProtectedRouter from '../../components/common/ProtectedRouter'
import axios from 'axios'
import Swal from 'sweetalert2'


// Yup Validation Schema
const productSchema = yup.object({

    name: yup.string()
        .required('Product name is required'),

    image: yup.mixed()
        .test(
            'required',
            'Product image is required',
            (value) => value && value.length > 0
        ),

    category: yup.string()
        .required('Please select category'),

    price: yup.number()
        .typeError('Price must be a number')
        .positive('Price must be greater than 0')
        .required('Price is required'),

    size: yup.string()
        .required('Product size is required')

})


const ManageProducts = () => {

    const token = JSON.parse(localStorage.getItem('loginToken'))

    const [showModal, setShowModal] = useState(false)
    const [search, setSearch] = useState('')
    const [products, setProducts] = useState([])
    const [editId, setEditId] = useState(null)

    // Pagination
    const [page, setPage] = useState(1)
    const productsPerPage = 8


    const getProducts = async () => {
        const result = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/get-products`)
        setProducts(result?.data?.data || [])
    }

    useEffect(() => {
        getProducts()
    }, [])


    // =>Auto fill Update data in the form 
    const updateProduct = (item) => {
        setEditId(item._id)
        setValue("name", item.name)
        setValue("category", item.category)
        setValue("price", item.price)
        setValue("size", item.size)

        setShowModal(true)
    }


    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
        resolver: yupResolver(productSchema),
        defaultValues: {
            name: '',
            category: '',
            price: '',
            size: ''
        }
    })


    // => Get Data 
    const onSubmit = async (data) => {
        try {
            if (data?.image?.length === 0) {

                Swal.fire({
                    title: "Warning!",
                    text: "Please Upload The File",
                    icon: "warning",
                    confirmButtonColor: "#ea1627"
                })

                return
            }

            const formData = new FormData()

            formData.append('name', data.name)
            formData.append('category', data.category)
            formData.append('price', data.price)
            formData.append('size', data.size)
            formData.append('image', data.image[0])

            const result = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/addProducts`, formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (result.data.success) {

                Swal.fire({
                    title: "Success!",
                    text: result.data.message,
                    icon: "success",
                    confirmButtonColor: "#ea1627"
                })

                getProducts()
                setShowModal(false)
                reset()
            }

        } catch (error) {

            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "Product adding failed",
                icon: "error",
                confirmButtonColor: "#ea1627"
            })

        }
    }


    // => Delete Data
    const deleteProduct = async (_id) => {

        const confirmDelete = await Swal.fire({
            title: "Are you sure?",
            text: "You want to delete this product?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ea1627",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel"
        })

        if (!confirmDelete.isConfirmed) {
            return
        }

        try {
            const result = await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/del-products/${_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (result.data.success == true) {

                Swal.fire({
                    title: "Deleted!",
                    text: result.data.message || "Product Deleted Successfully",
                    icon: "success",
                    confirmButtonColor: "#ea1627"
                })

                console.log(result.data.message)
                getProducts()
            }

        } catch (error) {

            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "Product deletion failed",
                icon: "error",
                confirmButtonColor: "#ea1627"
            })

        }
    }


    //Update Data 
    const updateProductData = async (data) => {
        try {

            const formData = new FormData()

            formData.append("name", data.name)
            formData.append("category", data.category)
            formData.append("price", data.price)
            formData.append("size", data.size)

            if (data.image?.[0]) {
                formData.append("image", data.image[0])
            }

            const result = await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/update-products/${editId}`, formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            if (result.data.success) {

                Swal.fire({
                    title: "Success!",
                    text: result.data.message,
                    icon: "success",
                    confirmButtonColor: "#ea1627"
                })

                setShowModal(false)
                reset()
                setEditId(null)
                getProducts()
            }
            else {

                Swal.fire({
                    title: "Error!",
                    text: result.data.message,
                    icon: "error",
                    confirmButtonColor: "#ea1627"
                })

            }

        } catch (error) {

            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "Product update failed",
                icon: "error",
                confirmButtonColor: "#ea1627"
            })

        }
    }


    //=> Search Products
    const filteredProducts = products.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
    )


    // Pagination Logic
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage)

    const indexOfLastProduct = page * productsPerPage
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage

    const currentProducts = filteredProducts.slice(
        indexOfFirstProduct,
        indexOfLastProduct
    )


    return (

        <div className="products-page">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

                <div className="d-flex align-items-center gap-3">
                    <h4 className="fw-bold mb-0">
                        Products
                    </h4>

                    <Link
                        to="/admin-dashboard"
                        className="btn btn-outline-danger btn-sm"
                    >
                        ← Dashboard
                    </Link>
                </div>

                {/* add products module button */}
                <button
                    className="btn btn-danger px-3"
                    onClick={() => setShowModal(true)}
                >
                    + Add Product
                </button>

            </div>


            {/* Search */}
            <div className="mb-3">

                <input
                    type="text"
                    className="form-control product-search"
                    placeholder="🔍 Search products..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setPage(1)
                    }}
                />

            </div>


            {/* Products Table */}
            <div className="table-responsive product-table-wrapper">
                <table className="table align-middle product-table mb-0">

                    <thead className='text-center'>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Size</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody className='text-center'>

                        {currentProducts.length > 0 ? (
                            currentProducts.map((item) => (

                                <tr key={item.id}>

                                    <td>
                                        <div className="product-emoji ">
                                            <img className="img-fluid" src={`${import.meta.env.VITE_API_BASE_URL}/uploads/${item?.image}`} />
                                        </div>
                                    </td>

                                    <td className="fw-semibold">
                                        {item.name}
                                    </td>

                                    <td>
                                        {item.category}
                                    </td>

                                    <td>
                                        ₹{item.price}
                                    </td>

                                    <td>
                                        {item.size}
                                    </td>

                                    <td>
                                        <span className="badge bg-success-subtle text-success">
                                            Active
                                        </span>
                                    </td>

                                    <td>
                                        <div className='d-flex justify-content-center gap-3'>

                                            <span onClick={() => updateProduct(item)} className="badge btn bg-primary-subtle text-primary ">
                                                Edit
                                            </span>

                                            <span onClick={() => deleteProduct(item._id)} className="badge btn bg-danger-subtle text-danger">
                                                del
                                            </span>

                                        </div>
                                    </td>

                                </tr>

                            ))

                        ) : (

                            <tr>
                                <td
                                    colSpan="7"
                                    className="text-center py-4"
                                >
                                    No Products Found
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>


            {/* Pagination */}
            {filteredProducts.length > 0 && (

                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4">

                    <span>
                        Showing {indexOfFirstProduct + 1} - {Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} products
                    </span>

                    <div className="d-flex align-items-center gap-2">

                        <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={page <= 1}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </button>

                        <span className="px-2">
                            {page} / {totalPages}
                        </span>

                        <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={page >= totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </button>

                    </div>

                </div>

            )}


            {/* Add Product Modal */}
            {showModal && (

                <div className="product-modal-overlay">

                    <div className="product-modal">

                        {/* Modal Header */}
                        <div className="d-flex justify-content-between align-items-center mb-4">

                            <h5 className="fw-bold mb-0">
                                {editId ? "Update Product" : "Add New Product"}
                            </h5>

                            <button
                                className="btn-close"
                                onClick={() => {
                                    setShowModal(false)
                                    setEditId(null)
                                    reset()
                                }}
                            ></button>

                        </div>


                        {/* Product Form */}
                        <form onSubmit={handleSubmit(editId ? updateProductData : onSubmit)}>

                            {/* Product Name */}
                            <div className="mb-3">

                                <label className="form-label">
                                    Product Name
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter product name"
                                    {...register('name')}
                                />

                                <small className="text-danger">
                                    {errors.name?.message}
                                </small>

                            </div>


                            {/* Product Image */}
                            <div className="mb-3">

                                <label className="form-label">
                                    Product Image
                                </label>

                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    {...register('image')}
                                />

                                <small className="text-danger">
                                    {errors.image?.message}
                                </small>

                            </div>


                            {/* Product Category */}
                            <div className="mb-3">

                                <label className="form-label">
                                    Category
                                </label>

                                <select
                                    className="form-select"
                                    {...register('category')}
                                >

                                    <option value="">
                                        Select Category
                                    </option>

                                    <option value="Fruits">
                                        Fruits
                                    </option>

                                    <option value="Vegetables">
                                        Vegetables
                                    </option>

                                    <option value="Dairy">
                                        Dairy
                                    </option>

                                    <option value="Bakery">
                                        Bakery
                                    </option>

                                    <option value="Grocery">
                                        Masala & Dry Fruits
                                    </option>

                                    <option value="Grocery">
                                        Snacks And Namkeen
                                    </option>

                                    <option value="Grocery">
                                        Beverages
                                    </option>

                                    <option value="Grocery">
                                        Household & Cleaning
                                    </option>

                                    <option value="Grocery">
                                        Personal Care
                                    </option>

                                    <option value="Grocery">
                                        Baby Care
                                    </option>

                                </select>

                                <small className="text-danger">
                                    {errors.category?.message}
                                </small>

                            </div>


                            {/* Product Price */}
                            <div className="mb-3">

                                <label className="form-label">
                                    Product Price (₹)
                                </label>

                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Enter price"
                                    {...register('price')}
                                />

                                <small className="text-danger">
                                    {errors.price?.message}
                                </small>

                            </div>


                            {/* Product Size */}
                            <div className="mb-4">

                                <label className="form-label">
                                    Product Size
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Example: 1 kg, 500 g, 1 litre"
                                    {...register('size')}
                                />

                                <small className="text-danger">
                                    {errors.size?.message}
                                </small>

                            </div>


                            {/* Form Buttons */}
                            <div className="d-flex justify-content-end gap-2">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setShowModal(false)
                                        setEditId(null)
                                        reset()
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-danger"
                                >
                                    {editId ? ' Update Product' : ' Add Product'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    )

}


export default ProtectedRouter(ManageProducts, 'admin')
