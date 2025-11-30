import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loadsApi, offersApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  formatDate,
  formatDateTime,
  formatCurrency,
  formatWeight,
  getEquipmentTypeLabel,
  getStatusColor,
  getStatusLabel,
} from '@/lib/utils';

export default function ShipperLoadDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: load, isLoading: loadLoading } = useQuery({
    queryKey: ['load', id],
    queryFn: async () => {
      const response = await loadsApi.getById(id!);
      return response.data.data;
    },
    enabled: !!id,
  });

  const { data: offers, isLoading: offersLoading } = useQuery({
    queryKey: ['load-offers', id],
    queryFn: async () => {
      const response = await offersApi.getByLoad(id!);
      return response.data.data;
    },
    enabled: !!id,
  });

  const counterMutation = useMutation({
    mutationFn: ({ offerId, newRate, message }: { offerId: string; newRate: number; message?: string }) =>
      offersApi.counter(offerId, newRate, message),
    onSuccess: () => {
      toast.success('Counter offer sent!');
      queryClient.invalidateQueries({ queryKey: ['load-offers', id] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to counter offer');
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (offerId: string) => offersApi.accept(offerId),
    onSuccess: () => {
      toast.success('Offer accepted!');
      queryClient.invalidateQueries({ queryKey: ['load', id] });
      queryClient.invalidateQueries({ queryKey: ['load-offers', id] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to accept offer');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (offerId: string) => offersApi.reject(offerId),
    onSuccess: () => {
      toast.success('Offer rejected');
      queryClient.invalidateQueries({ queryKey: ['load-offers', id] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to reject offer');
    },
  });

  if (loadLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  if (!load) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="card text-center py-12">
            <p className="text-red-600">Load not found</p>
            <button onClick={() => navigate('/shipper')} className="btn-primary mt-4">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate('/shipper')} className="text-primary-600 hover:text-primary-700 mb-4">
          ← Back to Dashboard
        </button>

        {/* Load Details */}
        <div className="card mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{load.referenceNumber}</h1>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(load.status)}`}>
                {getStatusLabel(load.status)}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Pickup */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">PICKUP</h3>
              <p className="font-medium text-gray-900">{load.pickupAddressLine1}</p>
              {load.pickupAddressLine2 && <p className="text-gray-600">{load.pickupAddressLine2}</p>}
              <p className="text-gray-900">
                {load.pickupCity}, {load.pickupState} {load.pickupZip}
              </p>
              <p className="text-sm text-gray-600 mt-2">{formatDate(load.pickupDate)}</p>
              {load.pickupTimeStart && load.pickupTimeEnd && (
                <p className="text-sm text-gray-600">
                  {load.pickupTimeStart} - {load.pickupTimeEnd}
                </p>
              )}
            </div>

            {/* Delivery */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">DELIVERY</h3>
              <p className="font-medium text-gray-900">{load.deliveryAddressLine1}</p>
              {load.deliveryAddressLine2 && <p className="text-gray-600">{load.deliveryAddressLine2}</p>}
              <p className="text-gray-900">
                {load.deliveryCity}, {load.deliveryState} {load.deliveryZip}
              </p>
              <p className="text-sm text-gray-600 mt-2">{formatDate(load.deliveryDate)}</p>
              {load.deliveryTimeStart && load.deliveryTimeEnd && (
                <p className="text-sm text-gray-600">
                  {load.deliveryTimeStart} - {load.deliveryTimeEnd}
                </p>
              )}
            </div>
          </div>

          <div className="border-t mt-6 pt-6 grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500">Equipment</p>
              <p className="font-medium text-gray-900">{getEquipmentTypeLabel(load.equipmentType)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Weight</p>
              <p className="font-medium text-gray-900">{formatWeight(load.weight)}</p>
            </div>
            {load.commodity && (
              <div>
                <p className="text-sm text-gray-500">Commodity</p>
                <p className="font-medium text-gray-900">{load.commodity}</p>
              </div>
            )}
          </div>

          {load.specialInstructions && (
            <div className="border-t mt-6 pt-6">
              <p className="text-sm text-gray-500 mb-2">Special Instructions</p>
              <p className="text-gray-900">{load.specialInstructions}</p>
            </div>
          )}

          {load.budgetMin && load.budgetMax && (
            <div className="border-t mt-6 pt-6">
              <p className="text-sm text-gray-500 mb-2">Budget Range</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(load.budgetMin)} - {formatCurrency(load.budgetMax)}
              </p>
            </div>
          )}
        </div>

        {/* Offers */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Offers {offers && `(${offers.length})`}
          </h2>

          {offersLoading ? (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : !offers || offers.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              No offers yet. Carriers will see your load and submit offers.
            </div>
          ) : (
            <div className="space-y-4">
              {offers.map((offer) => (
                <div key={offer.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-medium text-gray-900">
                        {offer.carrier?.user?.firstName} {offer.carrier?.user?.lastName}
                      </p>
                      <p className="text-sm text-gray-600">{offer.carrier?.companyName}</p>
                      <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(offer.status)}`}>
                        {getStatusLabel(offer.status)}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary-600">{formatCurrency(offer.currentRate)}</p>
                      <p className="text-xs text-gray-500">{formatDateTime(offer.createdAt)}</p>
                    </div>
                  </div>

                  {offer.message && (
                    <div className="bg-gray-50 rounded p-3 mb-4">
                      <p className="text-sm text-gray-700">{offer.message}</p>
                    </div>
                  )}

                  {/* Negotiation History */}
                  {offer.negotiationHistory.length > 1 && (
                    <div className="border-t pt-3 mb-4">
                      <p className="text-xs font-medium text-gray-500 mb-2">Negotiation History</p>
                      <div className="space-y-2">
                        {offer.negotiationHistory.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-gray-600">
                              {item.actor === 'carrier' ? 'Carrier' : 'You'} offered:
                            </span>
                            <span className="font-medium">{formatCurrency(item.rate)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {offer.status === 'PENDING' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => acceptMutation.mutate(offer.id)}
                        disabled={acceptMutation.isPending}
                        className="btn-primary flex-1"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => {
                          const newRate = prompt('Enter counter offer amount:');
                          if (newRate) {
                            counterMutation.mutate({
                              offerId: offer.id,
                              newRate: parseFloat(newRate),
                            });
                          }
                        }}
                        disabled={counterMutation.isPending}
                        className="btn-outline flex-1"
                      >
                        Counter
                      </button>
                      <button
                        onClick={() => rejectMutation.mutate(offer.id)}
                        disabled={rejectMutation.isPending}
                        className="btn-secondary"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

