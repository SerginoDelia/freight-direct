import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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

const offerSchema = z.object({
  rateOffered: z.number().positive('Rate must be positive'),
  message: z.string().optional(),
});

type OfferForm = z.infer<typeof offerSchema>;

export default function CarrierLoadDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showOfferForm, setShowOfferForm] = useState(false);

  const { data: load, isLoading: loadLoading } = useQuery({
    queryKey: ['load', id],
    queryFn: async () => {
      const response = await loadsApi.getById(id!);
      return response.data.data;
    },
    enabled: !!id,
  });

  const { data: offers } = useQuery({
    queryKey: ['load-offers', id],
    queryFn: async () => {
      const response = await offersApi.getByLoad(id!);
      return response.data.data;
    },
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OfferForm>({
    resolver: zodResolver(offerSchema),
  });

  const createOfferMutation = useMutation({
    mutationFn: (data: OfferForm) =>
      offersApi.create({
        loadId: id!,
        ...data,
      }),
    onSuccess: () => {
      toast.success('Offer submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['load-offers', id] });
      queryClient.invalidateQueries({ queryKey: ['carrier-offers'] });
      setShowOfferForm(false);
      reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to submit offer');
    },
  });

  const counterMutation = useMutation({
    mutationFn: ({ offerId, newRate, message }: { offerId: string; newRate: number; message?: string }) =>
      offersApi.counter(offerId, newRate, message),
    onSuccess: () => {
      toast.success('Counter offer sent!');
      queryClient.invalidateQueries({ queryKey: ['load-offers', id] });
      queryClient.invalidateQueries({ queryKey: ['carrier-offers'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to send counter offer');
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: (offerId: string) => offersApi.withdraw(offerId),
    onSuccess: () => {
      toast.success('Offer withdrawn');
      queryClient.invalidateQueries({ queryKey: ['load-offers', id] });
      queryClient.invalidateQueries({ queryKey: ['carrier-offers'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Failed to withdraw offer');
    },
  });

  const onSubmitOffer = (data: OfferForm) => {
    createOfferMutation.mutate(data);
  };

  // Find my offer if it exists
  const myOffer = offers?.find(offer => offer.carrier);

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
            <button onClick={() => navigate('/carrier/browse')} className="btn-primary mt-4">
              Back to Browse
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
        <button onClick={() => navigate('/carrier/browse')} className="text-primary-600 hover:text-primary-700 mb-4">
          ← Back to Browse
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
            {load.budgetMin && load.budgetMax && (
              <div className="text-right">
                <p className="text-sm text-gray-500">Budget Range</p>
                <p className="text-2xl font-bold text-primary-600">
                  {formatCurrency(load.budgetMin)} - {formatCurrency(load.budgetMax)}
                </p>
              </div>
            )}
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
        </div>

        {/* My Offer or Submit Offer */}
        {myOffer ? (
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Offer</h2>

            <div className="border rounded-lg p-4 mb-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-2xl font-bold text-primary-600">{formatCurrency(myOffer.currentRate)}</p>
                  <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(myOffer.status)}`}>
                    {getStatusLabel(myOffer.status)}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{formatDateTime(myOffer.createdAt)}</p>
              </div>

              {myOffer.message && (
                <div className="bg-gray-50 rounded p-3 mb-4">
                  <p className="text-sm text-gray-700">{myOffer.message}</p>
                </div>
              )}

              {/* Negotiation History */}
              {myOffer.negotiationHistory.length > 1 && (
                <div className="border-t pt-3 mb-4">
                  <p className="text-xs font-medium text-gray-500 mb-2">Negotiation History</p>
                  <div className="space-y-2">
                    {myOffer.negotiationHistory.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.actor === 'carrier' ? 'You' : 'Shipper'} offered:
                        </span>
                        <span className="font-medium">{formatCurrency(item.rate)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              {myOffer.status === 'COUNTERED' && (
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      const newRate = prompt('Enter your counter offer amount:');
                      if (newRate) {
                        counterMutation.mutate({
                          offerId: myOffer.id,
                          newRate: parseFloat(newRate),
                        });
                      }
                    }}
                    disabled={counterMutation.isPending}
                    className="btn-primary flex-1"
                  >
                    Counter Offer
                  </button>
                  <button
                    onClick={() => withdrawMutation.mutate(myOffer.id)}
                    disabled={withdrawMutation.isPending}
                    className="btn-secondary"
                  >
                    Withdraw
                  </button>
                </div>
              )}

              {myOffer.status === 'PENDING' && (
                <button
                  onClick={() => withdrawMutation.mutate(myOffer.id)}
                  disabled={withdrawMutation.isPending}
                  className="btn-secondary"
                >
                  Withdraw Offer
                </button>
              )}
            </div>
          </div>
        ) : load.status === 'OPEN' ? (
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Submit Your Offer</h2>

            {!showOfferForm ? (
              <button onClick={() => setShowOfferForm(true)} className="btn-primary">
                Make an Offer
              </button>
            ) : (
              <form onSubmit={handleSubmit(onSubmitOffer)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Rate Offer *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                    <input
                      {...register('rateOffered', { valueAsNumber: true })}
                      type="number"
                      className="input-field pl-7"
                      placeholder="2300"
                    />
                  </div>
                  {errors.rateOffered && (
                    <p className="mt-1 text-sm text-red-600">{errors.rateOffered.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message (Optional)
                  </label>
                  <textarea
                    {...register('message')}
                    rows={3}
                    className="input-field"
                    placeholder="I can pick up early if needed..."
                  />
                </div>

                <div className="flex space-x-2">
                  <button
                    type="submit"
                    disabled={createOfferMutation.isPending}
                    className="btn-primary flex-1"
                  >
                    {createOfferMutation.isPending ? 'Submitting...' : 'Submit Offer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOfferForm(false);
                      reset();
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="text-gray-600">This load is no longer available for offers.</p>
          </div>
        )}
      </div>
    </div>
  );
}

