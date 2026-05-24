import React, { useState, useEffect } from 'react';
import { productsAPI } from '../api/apiClient';
import { Table } from '../components/common/DataDisplay';
import { Button, Card, Input, Select } from '../components/common/FormElements';
import { Plus, Edit, Trash2, Search, AlertCircle } from 'lucide-react';
import { useAsync, usePagination } from '../hooks/useAsync';

export const ProductsPage = () => {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    costPrice: '',
    sellingPrice: '',
    minimumStock: '10'
  });

  const { page, goToPage } = usePagination(1, 20);
  const { data, loading, execute: fetchProducts } = useAsync(
    () => productsAPI.getAll(page, 20, search)
  );

  useEffect(() => {
    fetchProducts();
  }, [page, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await productsAPI.update(editingId, formData);
      } else {
        await productsAPI.create(formData);
      }
      setFormData({
        sku: '',
        name: '',
        description: '',
        costPrice: '',
        sellingPrice: '',
        minimumStock: '10'
      });
      setShowForm(false);
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const columns = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Product Name' },
    { key: 'costPrice', label: 'Cost', render: (val) => `$${val.toFixed(2)}` },
    { key: 'sellingPrice', label: 'Selling', render: (val) => `$${val.toFixed(2)}` },
    { key: 'totalQuantity', label: 'Stock' },
    {
      key: 'id',
      label: 'Actions',
      render: (val) => (
        <div className="flex gap-2">
          <button className="p-1 hover:bg-blue-100 text-blue-600 rounded">
            <Edit className="w-4 h-4" />
          </button>
          <button className="p-1 hover:bg-red-100 text-red-600 rounded">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Products</h1>
        <Button onClick={() => setShowForm(!showForm)} variant="primary">
          <Plus className="w-5 h-5 mr-2" />
          Add Product
        </Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="SKU"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                required
              />
              <Input
                label="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <Input
                label="Cost Price"
                type="number"
                step="0.01"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                required
              />
              <Input
                label="Selling Price"
                type="number"
                step="0.01"
                value={formData.sellingPrice}
                onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                required
              />
              <Input
                label="Minimum Stock"
                type="number"
                value={formData.minimumStock}
                onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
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
            placeholder="Search products..."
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

export default ProductsPage;
