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
  getStatusColor,
  getStatusLabel,
} from '@/lib/utils';

export default function ShipperDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['shipper-loads'],
    queryFn: async () => {
      const response = await loadsApi.getMy();
      return response.data.data;
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Loads</h1>
            <p className="text-gray-600 mt-1">Manage your freight postings</p>
          </div>
          <Link to="/shipper/loads/new" className="btn-primary">
            + Post New Load
          </Link>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : error ? (
          <div className="card text-center py-12">
            <p className="text-red-600">Failed to load data. Please try again.</p>
          </div>
        ) : !data || data.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No loads yet</h3>
            <p className="text-gray-600 mb-6">Post your first load to get started</p>
            <Link to="/shipper/loads/new" className="btn-primary inline-block">
              Post Load
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {data.map((load) => (
              <Link
                key={load.id}
                to={`/shipper/loads/${load.id}`}
                className="card hover:shadow-lg transition-shadow duration-200"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {load.referenceNumber}
                      </h3>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                          load.status
                        )}`}
                      >
                        {getStatusLabel(load.status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {getEquipmentTypeLabel(load.equipmentType)} • {formatWeight(load.weight)}
                    </p>
                  </div>
                  {load._count && load._count.offers > 0 && (
                    <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium">
                      {load._count.offers} {load._count.offers === 1 ? 'Offer' : 'Offers'}
                    </span>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  {/* Pickup */}
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">PICKUP</div>
                    <div className="text-sm font-medium text-gray-900">
                      {load.pickupCity}, {load.pickupState}
                    </div>
                    <div className="text-sm text-gray-600">{formatDate(load.pickupDate)}</div>
                  </div>

                  {/* Delivery */}
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">DELIVERY</div>
                    <div className="text-sm font-medium text-gray-900">
                      {load.deliveryCity}, {load.deliveryState}
                    </div>
                    <div className="text-sm text-gray-600">{formatDate(load.deliveryDate)}</div>
                  </div>
                </div>

                {load.budgetMin && load.budgetMax && (
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600">
                      Budget: {formatCurrency(load.budgetMin)} - {formatCurrency(load.budgetMax)}
                    </div>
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

