import React, { useState, useEffect } from 'react';
import { salesAPI } from '../api/apiClient';
import { Table } from '../components/common/DataDisplay';
import { Button, Card, Badge } from '../components/common/FormElements';
import { Plus, Eye, DownloadCloud } from 'lucide-react';
import { useAsync, usePagination } from '../hooks/useAsync';

export const SalesPage = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const { page, goToPage } = usePagination(1, 10);
  const { data, loading, execute: fetchInvoices } = useAsync(
    () => salesAPI.getAll(page, 10, statusFilter)
  );

  useEffect(() => {
    fetchInvoices();
  }, [page, statusFilter]);

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice No.' },
    { key: 'customer', label: 'Customer', render: (val) => val?.name },
    { key: 'invoiceDate', label: 'Date', render: (val) => new Date(val).toLocaleDateString() },
    { key: 'totalAmount', label: 'Amount', render: (val) => `$${val.toLocaleString()}` },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <Badge variant={val === 'PAID' ? 'success' : val === 'OVERDUE' ? 'danger' : 'warning'}>
          {val}
        </Badge>
      )
    },
    {
      key: 'id',
      label: 'Actions',
      render: (val) => (
        <div className="flex gap-2">
          <button className="p-1 hover:bg-blue-100 text-blue-600 rounded">
            <Eye className="w-4 h-4" />
          </button>
          <button className="p-1 hover:bg-green-100 text-green-600 rounded">
            <DownloadCloud className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Sales Invoices</h1>
        <Button variant="primary">
          <Plus className="w-5 h-5 mr-2" />
          New Invoice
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
            <option value="PAID">Paid</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="OVERDUE">Overdue</option>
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

export default SalesPage;
