import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { offersApi } from '@/lib/api';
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

export default function CarrierDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['carrier-offers'],
    queryFn: async () => {
      const response = await offersApi.getMy();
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
            <h1 className="text-3xl font-bold text-gray-900">My Offers</h1>
            <p className="text-gray-600 mt-1">Track your bids and negotiations</p>
          </div>
          <Link to="/carrier/browse" className="btn-primary">
            Browse Loads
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
            <div className="text-6xl mb-4">🚚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No offers yet</h3>
            <p className="text-gray-600 mb-6">Browse available loads and submit your first offer</p>
            <Link to="/carrier/browse" className="btn-primary inline-block">
              Browse Loads
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {data.map((offer) => (
              <div key={offer.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Link
                      to={`/carrier/loads/${offer.loadId}`}
                      className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                    >
                      {offer.load?.referenceNumber}
                    </Link>
                    <p className="text-sm text-gray-600 mt-1">
                      {offer.load && getEquipmentTypeLabel(offer.load.equipmentType)} •{' '}
                      {offer.load && formatWeight(offer.load.weight)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">{formatCurrency(offer.currentRate)}</p>
                    <span className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(offer.status)}`}>
                      {getStatusLabel(offer.status)}
                    </span>
                  </div>
                </div>

                {offer.load && (
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-1">PICKUP</div>
                      <div className="text-sm font-medium text-gray-900">
                        {offer.load.pickupCity}, {offer.load.pickupState}
                      </div>
                      <div className="text-sm text-gray-600">{formatDate(offer.load.pickupDate)}</div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-1">DELIVERY</div>
                      <div className="text-sm font-medium text-gray-900">
                        {offer.load.deliveryCity}, {offer.load.deliveryState}
                      </div>
                      <div className="text-sm text-gray-600">{formatDate(offer.load.deliveryDate)}</div>
                    </div>
                  </div>
                )}

                {/* Negotiation History */}
                {offer.negotiationHistory.length > 1 && (
                  <div className="border-t pt-3">
                    <p className="text-xs font-medium text-gray-500 mb-2">Negotiation History</p>
                    <div className="flex space-x-4 text-sm">
                      {offer.negotiationHistory.slice(-3).map((item, index) => (
                        <div key={index}>
                          <span className="text-gray-600">{item.actor === 'carrier' ? 'You' : 'Shipper'}:</span>{' '}
                          <span className="font-medium">{formatCurrency(item.rate)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

