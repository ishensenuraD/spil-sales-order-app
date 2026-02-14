import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchClients, fetchItems } from '../redux/slices/masterDataSlice';
import { createOrder, updateOrder, fetchOrders } from '../redux/slices/salesOrderSlice';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { Trash, Save, ArrowLeft, Plus } from 'lucide-react';
import axios from 'axios';

const OrderForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Global State
    const { clients, items } = useSelector((state) => state.masterData);

    // Local State
    const [formData, setFormData] = useState({
        invoiceNo: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        referenceNo: '',
        note: '', 
        clientId: '',
        deliveryAddress1: '',
        deliveryAddress2: '',
        deliveryAddress3: '', 
        deliveryState: '',
        deliveryPostCode: '',
    });

    const [lines, setLines] = useState([]);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [touched, setTouched] = useState({});

    const totals = lines.reduce((acc, line) => {
        return {
            excl: acc.excl + (parseFloat(line.exclAmount) || 0),
            tax: acc.tax + (parseFloat(line.taxAmount) || 0),
            incl: acc.incl + (parseFloat(line.inclAmount) || 0),
        };
    }, { excl: 0, tax: 0, incl: 0 });

    useEffect(() => {
        dispatch(fetchClients());
        dispatch(fetchItems());
    }, [dispatch]);

    useEffect(() => {
        if (id) {
            axios.get(`http://localhost:2003/api/orders/${id}`)
                .then(res => {
                    const order = res.data;
                    setFormData({
                        invoiceNo: order.invoiceNo,
                        invoiceDate: order.invoiceDate,
                        referenceNo: order.referenceNo,
                        note: order.note || '',
                        clientId: order.clientId,
                        deliveryAddress1: order.deliveryAddress1,
                        deliveryAddress2: order.deliveryAddress2,
                        deliveryAddress3: order.deliveryAddress3,
                        deliveryState: order.deliveryState,
                        deliveryPostCode: order.deliveryPostCode,
                    });
                    setLines(order.lines.map(line => ({
                        ...line,
                    })));
                })
                .catch(err => {
                    setError('Failed to load order data');
                });
        } else {
            setFormData(prev => ({
                ...prev,
                invoiceNo: `INV-${Date.now().toString().slice(-6)}`
            }));
        }
    }, [id]);

    const handleClientChange = (e) => {
        const clientId = e.target.value;
        handleFieldChange('clientId', clientId);
        
        const client = clients.find(c => c.id.toString() === clientId);
        if (client) {
            setFormData(prev => ({
                ...prev,
                clientId: clientId,
                deliveryAddress1: client.address1 || '',
                deliveryAddress2: client.address2 || '',
                deliveryAddress3: client.address3 || '',
                deliveryState: client.state || '',
                deliveryPostCode: client.postCode || '',
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                clientId: clientId,
                deliveryAddress1: '', deliveryAddress2: '', deliveryAddress3: '', deliveryState: '', deliveryPostCode: ''
            }));
        }
    };

    const addLine = () => {
        setLines([...lines, {
            itemId: '',
            itemCode: '',
            description: '',
            note: '',
            quantity: 1,
            price: 0,
            taxRate: 0, 
            exclAmount: 0,
            taxAmount: 0,
            inclAmount: 0
        }]);
    };

    const removeLine = (index) => {
        const newLines = [...lines];
        newLines.splice(index, 1);
        setLines(newLines);
    };

    const updateLine = (index, field, value) => {
        const newLines = [...lines];
        const line = { ...newLines[index] };

        if (field === 'itemId') {
            const item = items.find(i => i.id.toString() === value);
            if (item) {
                line.itemId = item.id;
                line.itemCode = item.code; 
                line.description = item.description;
                line.price = item.unitPrice;
            } else {
                line.itemId = ''; line.itemCode = ''; line.description = ''; line.price = 0;
            }
        } else if (field === 'itemCode') {
        } else if (field === 'description') {
        } else {
            line[field] = value;
        }

        // Calculations
        const qty = parseFloat(line.quantity) || 0;
        const price = parseFloat(line.price) || 0;
        const taxRate = parseFloat(line.taxRate) || 0;

        const excl = qty * price;
        const tax = excl * (taxRate / 100);
        const incl = excl + tax;

        line.exclAmount = excl.toFixed(2);
        line.taxAmount = tax.toFixed(2);
        line.inclAmount = incl.toFixed(2);

        newLines[index] = line;
        setLines(newLines);
        
        const errors = validateLineItem(index, field, value);
        setFieldErrors(errors);
    };

    // Validation functions
    const validateField = (name, value) => {
        const errors = {};
        
        switch (name) {
            case 'clientId':
                if (!value) errors.clientId = 'Customer is required';
                break;
            case 'deliveryAddress1':
                if (!value || value.trim() === '') errors.deliveryAddress1 = 'Address line 1 is required';
                if (value && value.length > 200) errors.deliveryAddress1 = 'Address line 1 must not exceed 200 characters';
                break;
            case 'deliveryAddress3':
                if (!value || value.trim() === '') errors.deliveryAddress3 = 'Suburb/City is required';
                if (value && value.length > 100) errors.deliveryAddress3 = 'Suburb/City must not exceed 100 characters';
                break;
            case 'deliveryState':
                if (!value || value.trim() === '') errors.deliveryState = 'State is required';
                if (value && value.length > 50) errors.deliveryState = 'State must not exceed 50 characters';
                break;
            case 'deliveryPostCode':
                if (!value || value.trim() === '') errors.deliveryPostCode = 'Post code is required';
                if (value && !/^\d{4}$/.test(value)) errors.deliveryPostCode = 'Post code must be exactly 4 digits';
                break;
            case 'invoiceNo':
                if (!value || value.trim() === '') errors.invoiceNo = 'Invoice number is required';
                if (value && !/^[A-Z0-9-]+$/.test(value)) errors.invoiceNo = 'Invoice number must contain only uppercase letters, numbers, and hyphens';
                if (value && value.length > 50) errors.invoiceNo = 'Invoice number must not exceed 50 characters';
                break;
            case 'invoiceDate':
                if (!value) errors.invoiceDate = 'Invoice date is required';
                if (value && new Date(value) > new Date()) errors.invoiceDate = 'Invoice date cannot be in the future';
                break;
            case 'referenceNo':
                if (value && value.length > 100) errors.referenceNo = 'Reference number must not exceed 100 characters';
                break;
            case 'note':
                if (value && value.length > 500) errors.note = 'Note must not exceed 500 characters';
                break;
        }
        
        return errors;
    };
    
    const validateLineItem = (index, field, value) => {
        const errors = { ...fieldErrors };
        const lineErrors = errors[`lines.${index}`] || {};
        
        switch (field) {
            case 'itemId':
                if (!value) lineErrors.itemId = 'Item is required';
                else delete lineErrors.itemId;
                break;
            case 'description':
                if (!value || value.trim() === '') lineErrors.description = 'Description is required';
                if (value && value.length > 500) lineErrors.description = 'Description must not exceed 500 characters';
                break;
            case 'quantity':
                const qty = parseFloat(value);
                if (!value || isNaN(qty)) lineErrors.quantity = 'Quantity is required';
                else if (qty <= 0) lineErrors.quantity = 'Quantity must be greater than 0';
                else if (qty > 9999.99) lineErrors.quantity = 'Quantity must not exceed 9999.99';
                else delete lineErrors.quantity;
                break;
            case 'price':
                const price = parseFloat(value);
                if (!value || isNaN(price)) lineErrors.price = 'Price is required';
                else if (price <= 0) lineErrors.price = 'Price must be greater than 0';
                else if (price > 99999.99) lineErrors.price = 'Price must not exceed 99999.99';
                else delete lineErrors.price;
                break;
            case 'taxRate':
                const tax = parseFloat(value);
                if (!value || isNaN(tax)) lineErrors.taxRate = 'Tax rate is required';
                else if (tax < 0) lineErrors.taxRate = 'Tax rate cannot be negative';
                else if (tax > 100) lineErrors.taxRate = 'Tax rate cannot exceed 100%';
                else delete lineErrors.taxRate;
                break;
        }
        
        if (Object.keys(lineErrors).length === 0) {
            delete errors[`lines.${index}`];
        } else {
            errors[`lines.${index}`] = lineErrors;
        }
        
        return errors;
    };
    
    const validateForm = () => {
        const errors = {};
        
        // Validate main form fields
        Object.keys(formData).forEach(field => {
            const fieldError = validateField(field, formData[field]);
            Object.assign(errors, fieldError);
        });
        
        // Validate line items
        if (lines.length === 0) {
            errors.lines = 'At least one line item is required';
        } else {
            lines.forEach((line, index) => {
                const lineErrors = {};
                if (!line.itemId) lineErrors.itemId = 'Item is required';
                if (!line.description || line.description.trim() === '') lineErrors.description = 'Description is required';
                if (!line.quantity || parseFloat(line.quantity) <= 0) lineErrors.quantity = 'Quantity must be greater than 0';
                if (!line.price || parseFloat(line.price) <= 0) lineErrors.price = 'Price must be greater than 0';
                if (line.taxRate === null || line.taxRate === undefined || parseFloat(line.taxRate) < 0 || parseFloat(line.taxRate) > 100) {
                    lineErrors.taxRate = 'Tax rate must be between 0 and 100';
                }
                
                if (Object.keys(lineErrors).length > 0) {
                    errors[`lines.${index}`] = lineErrors;
                }
            });
        }
        
        return errors;
    };
    
    const handleFieldChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        
        if (touched[field]) {
            const errors = validateField(field, value);
            setFieldErrors(prev => {
                const newErrors = { ...prev };
                if (Object.keys(errors).length === 0) {
                    delete newErrors[field];
                } else {
                    Object.assign(newErrors, errors);
                }
                return newErrors;
            });
        }
    };
    
    const handleFieldBlur = (field) => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const errors = validateField(field, formData[field]);
        setFieldErrors(prev => {
            const newErrors = { ...prev };
            if (Object.keys(errors).length === 0) {
                delete newErrors[field];
            } else {
                Object.assign(newErrors, errors);
            }
            return newErrors;
        });
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate all fields
        const errors = validateForm();
        setFieldErrors(errors);
        
        if (Object.keys(errors).length > 0) {
            setError('Please fix the validation errors before submitting');
            return;
        }
        
        const payload = {
            ...formData,
            lines: lines,
            totalExcl: totals.excl,
            totalTax: totals.tax,
            totalIncl: totals.incl
        };

        try {
            if (id) {
                await dispatch(updateOrder({ id, order: payload })).unwrap();
            } else {
                await dispatch(createOrder(payload)).unwrap();
            }
            setError('');
            setFieldErrors({});
            navigate('/');
        } catch (err) {
            if (err.response?.data?.errors) {
                // Handle backend validation errors
                setFieldErrors(err.response.data.errors);
                setError('Please fix the validation errors');
            } else {
                setError(err.response?.data?.message || 'Failed to save order. Please try again.');
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Display */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}
            
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-800">{id ? 'Edit Sales Order' : 'New Sales Order'}</h1>
                <div className="flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => navigate('/')} className="flex items-center gap-2">
                        <ArrowLeft size={16} /> Back
                    </Button>
                    {id && (
                        <Button type="button" variant="secondary" onClick={() => window.print()} className="flex items-center gap-2">
                            <Save size={16} /> Print
                        </Button>
                    )}
                    <Button type="submit" className="flex items-center gap-2">
                        <Save size={16} /> Save Order
                    </Button>
                </div>
            </div>

            {/* Form Fields */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-4 col-span-1 md:col-span-2">
                    <Select
                        label="Customer Name"
                        value={formData.clientId}
                        onChange={handleClientChange}
                        onBlur={() => handleFieldBlur('clientId')}
                        options={clients.map(c => ({ value: c.id, label: c.name }))}
                        error={fieldErrors.clientId}
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label="Address 1" 
                            value={formData.deliveryAddress1} 
                            onChange={e => handleFieldChange('deliveryAddress1', e.target.value)}
                            onBlur={() => handleFieldBlur('deliveryAddress1')}
                            error={fieldErrors.deliveryAddress1}
                            required
                        />
                        <Input 
                            label="Address 2" 
                            value={formData.deliveryAddress2} 
                            onChange={e => handleFieldChange('deliveryAddress2', e.target.value)}
                            onBlur={() => handleFieldBlur('deliveryAddress2')}
                            error={fieldErrors.deliveryAddress2}
                        />
                        <Input 
                            label="Suburb" 
                            value={formData.deliveryAddress3} 
                            onChange={e => handleFieldChange('deliveryAddress3', e.target.value)}
                            onBlur={() => handleFieldBlur('deliveryAddress3')}
                            error={fieldErrors.deliveryAddress3}
                            required
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <Input 
                                label="State" 
                                value={formData.deliveryState} 
                                onChange={e => handleFieldChange('deliveryState', e.target.value)}
                                onBlur={() => handleFieldBlur('deliveryState')}
                                error={fieldErrors.deliveryState}
                                required
                            />
                            <Input 
                                label="Post Code" 
                                value={formData.deliveryPostCode} 
                                onChange={e => handleFieldChange('deliveryPostCode', e.target.value)}
                                onBlur={() => handleFieldBlur('deliveryPostCode')}
                                error={fieldErrors.deliveryPostCode}
                                required
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-4 col-span-1 md:col-span-2">
                    <Input 
                        label="Invoice No" 
                        value={formData.invoiceNo} 
                        onChange={e => handleFieldChange('invoiceNo', e.target.value)}
                        onBlur={() => handleFieldBlur('invoiceNo')}
                        error={fieldErrors.invoiceNo}
                        required 
                    />
                    <Input 
                        label="Invoice Date" 
                        type="date" 
                        value={formData.invoiceDate} 
                        onChange={e => handleFieldChange('invoiceDate', e.target.value)}
                        onBlur={() => handleFieldBlur('invoiceDate')}
                        error={fieldErrors.invoiceDate}
                        required 
                    />
                    <Input 
                        label="Reference No" 
                        value={formData.referenceNo} 
                        onChange={e => handleFieldChange('referenceNo', e.target.value)}
                        onBlur={() => handleFieldBlur('referenceNo')}
                        error={fieldErrors.referenceNo}
                    />
                    <Input 
                        label="Note" 
                        value={formData.note} 
                        onChange={e => handleFieldChange('note', e.target.value)}
                        onBlur={() => handleFieldBlur('note')}
                        error={fieldErrors.note}
                    />
                </div>
            </div>

            {/* Lines Grid */}
            <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10"></th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">Item Code</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">Description</th>
                                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Note</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Qty</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Price</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-20">Tax %</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Excl Amt</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Tax Amt</th>
                                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Incl Amt</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {lines.map((line, index) => (
                                <tr key={index}>
                                    <td className="px-3 py-2">
                                        <button type="button" onClick={() => removeLine(index)} className="text-red-500 hover:text-red-700">
                                            <Trash size={16} />
                                        </button>
                                    </td>
                                    <td className="px-3 py-2">
                                        <select
                                            value={line.itemId}
                                            onChange={e => updateLine(index, 'itemId', e.target.value)}
                                            className={`w-full rounded text-sm focus:ring-2 ${
                                                fieldErrors[`lines.${index}`]?.itemId
                                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Select Code</option>
                                            {items.map(i => <option key={i.id} value={i.id}>{i.code}</option>)}
                                        </select>
                                        {fieldErrors[`lines.${index}`]?.itemId && (
                                            <div className="text-red-500 text-xs mt-1">{fieldErrors[`lines.${index}`].itemId}</div>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        <select
                                            value={line.itemId} 
                                            onChange={e => updateLine(index, 'itemId', e.target.value)}
                                            className={`w-full rounded text-sm focus:ring-2 bg-white ${
                                                fieldErrors[`lines.${index}`]?.description
                                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            }`}
                                        >
                                            <option value="">Select Item</option>
                                            {items.map(i => <option key={i.id} value={i.id}>{i.description}</option>)}
                                        </select>
                                        {fieldErrors[`lines.${index}`]?.description && (
                                            <div className="text-red-500 text-xs mt-1">{fieldErrors[`lines.${index}`].description}</div>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        <input
                                            type="text"
                                            value={line.note}
                                            onChange={e => updateLine(index, 'note', e.target.value)}
                                            className="w-full border-gray-300 rounded text-sm focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </td>
                                    <td className="px-3 py-2">
                                        <input
                                            type="number"
                                            value={line.quantity}
                                            onChange={e => updateLine(index, 'quantity', e.target.value)}
                                            className={`w-full text-right rounded text-sm focus:ring-2 ${
                                                fieldErrors[`lines.${index}`]?.quantity
                                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            }`}
                                            min="1"
                                        />
                                        {fieldErrors[`lines.${index}`]?.quantity && (
                                            <div className="text-red-500 text-xs mt-1">{fieldErrors[`lines.${index}`].quantity}</div>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        <input
                                            type="number"
                                            value={line.price}
                                            onChange={e => updateLine(index, 'price', e.target.value)}
                                            className={`w-full text-right rounded text-sm focus:ring-2 ${
                                                fieldErrors[`lines.${index}`]?.price
                                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            }`}
                                        />
                                        {fieldErrors[`lines.${index}`]?.price && (
                                            <div className="text-red-500 text-xs mt-1">{fieldErrors[`lines.${index}`].price}</div>
                                        )}
                                    </td>
                                    <td className="px-3 py-2">
                                        <input
                                            type="number"
                                            value={line.taxRate}
                                            onChange={e => updateLine(index, 'taxRate', e.target.value)}
                                            className={`w-full text-right rounded text-sm focus:ring-2 ${
                                                fieldErrors[`lines.${index}`]?.taxRate
                                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            }`}
                                        />
                                        {fieldErrors[`lines.${index}`]?.taxRate && (
                                            <div className="text-red-500 text-xs mt-1">{fieldErrors[`lines.${index}`].taxRate}</div>
                                        )}
                                    </td>
                                    <td className="px-3 py-2 text-right text-sm text-gray-700 bg-gray-50">
                                        {line.exclAmount}
                                    </td>
                                    <td className="px-3 py-2 text-right text-sm text-gray-700 bg-gray-50">
                                        {line.taxAmount}
                                    </td>
                                    <td className="px-3 py-2 text-right text-sm font-medium text-gray-900 bg-gray-50">
                                        {line.inclAmount}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-gray-200">
                    {fieldErrors.lines && (
                        <div className="text-red-500 text-sm mb-2">{fieldErrors.lines}</div>
                    )}
                    <Button type="button" variant="secondary" onClick={addLine} className="flex items-center gap-2 text-sm">
                        <Plus size={16} /> Add Item
                    </Button>
                </div>
            </div>

            {/* Totals Section */}
            <div className="flex justify-end">
                <div className="bg-white p-4 rounded-lg shadow border border-gray-200 w-80 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Excl:</span>
                        <span className="font-medium">{totals.excl.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total Tax:</span>
                        <span className="font-medium">{totals.tax.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2 flex justify-between text-lg font-bold">
                        <span className="text-gray-800">Total Incl:</span>
                        <span className="text-blue-600">{totals.incl.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default OrderForm;
