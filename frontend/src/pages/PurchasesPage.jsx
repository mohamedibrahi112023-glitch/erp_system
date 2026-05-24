import React, { useState, useEffect } from 'react';
import { purchasesAPI } from '../api/apiClient';
import { Table } from '../components/common/DataDisplay';
import { Button, Card, Badge } from '../components/common/FormElements';
import { Plus, Eye } from 'lucide-react';
import { useAsync, usePagination } from '../hooks/useAsync';

export const PurchasesPage = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const { page, goToPage } = usePagination(1, 10);
  const { data, loading, execute: fetchOrders } = useAsync(
    () => purchasesAPI.getAll(page, 10, statusFilter)
  );

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const columns = [
    { key: 'poNumber', label: 'PO No.' },
    { key: 'supplier', label: 'Supplier', render: (val) => val?.name },
    { key: 'orderDate', label: 'Date', render: (val) => new Date(val).toLocaleDateString() },
    { key: 'totalAmount', label: 'Amount', render: (val) => `$${val.toLocaleString()}` },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge variant={val === 'RECEIVED' ? 'success' : 'warning'}>
          {val}
        </Badge>
      )
    },
    {
      key: 'id',
      label: 'Actions',
      render: (val) => (
        <button className="p-1 hover:bg-blue-100 text-blue-600 rounded">
          <Eye className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Purchase Orders</h1>
        <Button variant="primary">
          <Plus className="w-5 h-5 mr-2" />
          New Purchase Order
        </Button>
      </div>

      <Card>
        <div className="mb-4 flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Status</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="RECEIVED">Received</option>
          </select>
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

export default PurchasesPage;
