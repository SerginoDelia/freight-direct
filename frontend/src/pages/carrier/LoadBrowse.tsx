import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { loadsApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  formatDate,
  formatCurrency,
  formatWeight,
  getEquipmentTypeLabel,
} from '@/lib/utils';

export default function LoadBrowse() {
  const [filters, setFilters] = useState({
    equipmentType: '',
    pickupState: '',
    deliveryState: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['available-loads', filters],
    queryFn: async () => {
      const params = {
        status: 'OPEN',
        ...filters,
      };
      const response = await loadsApi.getAll(params);
      return response.data.data;
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Browse Available Loads</h1>

        {/* Filters */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Equipment Type
              </label>
              <select
                value={filters.equipmentType}
                onChange={(e) => setFilters({ ...filters, equipmentType: e.target.value })}
                className="input-field"
              >
                <option value="">All</option>
                <option value="DRY_VAN">Dry Van</option>
                <option value="REEFER">Reefer</option>
                <option value="FLATBED">Flatbed</option>
                <option value="STEP_DECK">Step Deck</option>
                <option value="POWER_ONLY">Power Only</option>
                <option value="BOX_TRUCK">Box Truck</option>
                <option value="HOTSHOT">Hotshot</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Pickup State
              </label>
              <input
                type="text"
                value={filters.pickupState}
                onChange={(e) => setFilters({ ...filters, pickupState: e.target.value.toUpperCase() })}
                className="input-field"
                placeholder="CA"
                maxLength={2}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery State
              </label>
              <input
                type="text"
                value={filters.deliveryState}
                onChange={(e) => setFilters({ ...filters, deliveryState: e.target.value.toUpperCase() })}
                className="input-field"
                placeholder="AZ"
                maxLength={2}
              />
            </div>
          </div>

          {(filters.equipmentType || filters.pickupState || filters.deliveryState) && (
            <button
              onClick={() => setFilters({ equipmentType: '', pickupState: '', deliveryState: '' })}
              className="mt-4 text-sm text-primary-600 hover:text-primary-700"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Loads List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : !data || data.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No loads found</h3>
            <p className="text-gray-600">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {data.map((load) => (
              <Link
                key={load.id}
                to={`/carrier/loads/${load.id}`}
                className="card hover:shadow-lg transition-shadow duration-200"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {load.referenceNumber}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {getEquipmentTypeLabel(load.equipmentType)} • {formatWeight(load.weight)}
                    </p>
                  </div>
                  {load.budgetMin && load.budgetMax && (
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Budget Range</p>
                      <p className="text-lg font-semibold text-primary-600">
                        {formatCurrency(load.budgetMin)} - {formatCurrency(load.budgetMax)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">PICKUP</div>
                    <div className="text-sm font-medium text-gray-900">
                      {load.pickupCity}, {load.pickupState}
                    </div>
                    <div className="text-sm text-gray-600">{formatDate(load.pickupDate)}</div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">DELIVERY</div>
                    <div className="text-sm font-medium text-gray-900">
                      {load.deliveryCity}, {load.deliveryState}
                    </div>
                    <div className="text-sm text-gray-600">{formatDate(load.deliveryDate)}</div>
                  </div>
                </div>

                {load.specialInstructions && (
                  <div className="border-t pt-3">
                    <p className="text-xs font-medium text-gray-500 mb-1">Special Instructions</p>
                    <p className="text-sm text-gray-700 line-clamp-2">{load.specialInstructions}</p>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

