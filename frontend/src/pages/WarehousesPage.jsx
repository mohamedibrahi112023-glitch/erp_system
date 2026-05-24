import React, { useEffect, useState } from 'react';
import { warehousesAPI } from '../api/apiClient';
import { Card } from '../components/common/FormElements';
import { Button } from '../components/common/FormElements';
import { Package, Warehouse as WarehouseIcon } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';

export const WarehousesPage = () => {
  const { data: warehouses, loading, execute: fetchWarehouses } = useAsync(
    warehousesAPI.getAll
  );

  useEffect(() => {
    fetchWarehouses();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Warehouses</h1>
        <Button variant="primary">Add Warehouse</Button>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {warehouses?.map((warehouse) => (
            <Card key={warehouse.id} className="hover:shadow-xl cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">{warehouse.name}</h3>
                <WarehouseIcon className="w-6 h-6 text-primary-600" />
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-gray-600 dark:text-gray-400">{warehouse.location}</p>
                <p className="text-gray-600 dark:text-gray-400">{warehouse.address}</p>
                {warehouse.manager && (
                  <p className="text-gray-600 dark:text-gray-400">Manager: {warehouse.manager}</p>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Total Items</span>
                  <span className="text-2xl font-bold text-primary-600">
                    {warehouse.stocks?.length || 0}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default WarehousesPage;
