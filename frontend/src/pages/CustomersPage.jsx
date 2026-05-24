import React, { useState, useEffect } from 'react';
import { customersAPI } from '../api/apiClient';
import { Table, LoadingSkeleton } from '../components/common/DataDisplay';
import { Button, Card, Input } from '../components/common/FormElements';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useAsync, usePagination } from '../hooks/useAsync';

export const CustomersPage = () => {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    creditLimit: ''
  });

  const { page, goToPage } = usePagination(1, 10);
  const { data, loading, execute: fetchCustomers } = useAsync(
    () => customersAPI.getAll(page, 10, search)
  );

  useEffect(() => {
    fetchCustomers();
  }, [page, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await customersAPI.update(editingId, formData);
      } else {
        await customersAPI.create(formData);
      }
      setFormData({ name: '', email: '', phone: '', address: '', city: '', creditLimit: '' });
      setShowForm(false);
      setEditingId(null);
      fetchCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
    }
  };

  const handleEdit = (customer) => {
    setFormData(customer);
    setEditingId(customer.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure?')) {
      try {
        await customersAPI.delete(id);
        fetchCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
      }
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'city', label: 'City' },
    { key: 'creditLimit', label: 'Credit Limit', render: (val) => `$${val.toLocaleString()}` },
    {
      key: 'id',
      label: 'Actions',
      render: (val, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/20 text-blue-600 rounded"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(val)}
            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 rounded"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Customers</h1>
        <Button onClick={() => setShowForm(!showForm)} variant="primary">
          <Plus className="w-5 h-5 mr-2" />
          Add Customer
        </Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <Input
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <Input
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
              <Input
                label="Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
              <Input
                label="Credit Limit"
                type="number"
                value={formData.creditLimit}
                onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary">Save</Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="mb-4 flex gap-2">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field flex-1"
          />
        </div>
        <Table
          columns={columns}
          data={data?.data}
          loading={loading}
          pagination={data?.pagination}
          onPageChange={goToPage}
        />
      </Card>
    </div>
  );
};

export default CustomersPage;
