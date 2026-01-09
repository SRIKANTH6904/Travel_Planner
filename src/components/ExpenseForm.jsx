import React, { useState } from 'react';
import { Plane, Hotel, Coffee, ShoppingBag, Receipt, Check } from 'lucide-react';

const ExpenseForm = ({ onSubmit, onCancel, tripMembers, users }) => {
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        category: 'food',
        paidBy: tripMembers[0] || '',
        splitBetween: tripMembers,
        date: new Date().toISOString().split('T')[0]
    });

    const categories = [
        { value: 'transport', label: 'Transport', icon: <Plane size={20} /> },
        { value: 'accommodation', label: 'Accommodation', icon: <Hotel size={20} /> },
        { value: 'food', label: 'Food', icon: <Coffee size={20} /> },
        { value: 'activities', label: 'Activities', icon: <ShoppingBag size={20} /> },
        { value: 'shopping', label: 'Shopping', icon: <ShoppingBag size={20} /> },
        { value: 'other', label: 'Other', icon: <Receipt size={20} /> }
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ ...formData, amount: parseFloat(formData.amount) });
    };

    const toggleMember = (userId) => {
        setFormData(prev => ({
            ...prev,
            splitBetween: prev.splitBetween.includes(userId)
                ? prev.splitBetween.filter(id => id !== userId)
                : [...prev.splitBetween, userId]
        }));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <input
                    type="text"
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Dinner at restaurant"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="2400"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <div className="grid grid-cols-3 gap-2">
                    {categories.map(cat => (
                        <button
                            key={cat.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, category: cat.value })}
                            className={`p-3 rounded-lg border-2 flex flex-col items-center gap-1 ${formData.category === cat.value
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-200 text-gray-600'
                                }`}
                        >
                            {cat.icon}
                            <span className="text-xs font-medium">{cat.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Paid By</label>
                <select
                    value={formData.paidBy}
                    onChange={(e) => setFormData({ ...formData, paidBy: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    {tripMembers.map(userId => {
                        const user = users.find(u => u.id === userId);
                        return <option key={userId} value={userId}>{user?.name}</option>;
                    })}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Split Between</label>
                <div className="space-y-2">
                    {tripMembers.map(userId => {
                        const user = users.find(u => u.id === userId);
                        const isSelected = formData.splitBetween.includes(userId);
                        return (
                            <button
                                key={userId}
                                type="button"
                                onClick={() => toggleMember(userId)}
                                className={`w-full p-3 rounded-lg border-2 flex items-center justify-between ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{user?.avatar}</span>
                                    <span className="font-medium">{user?.name}</span>
                                </div>
                                {isSelected && <Check className="text-blue-600" size={20} />}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700"
                >
                    Add Expense
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default ExpenseForm;
