import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { loadsApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import type { EquipmentType } from '@/types';

const createLoadSchema = z.object({
  pickupAddressLine1: z.string().min(1, 'Pickup address is required'),
  pickupAddressLine2: z.string().optional(),
  pickupCity: z.string().min(1, 'Pickup city is required'),
  pickupState: z.string().length(2, 'Use 2-letter state code'),
  pickupZip: z.string().regex(/^\d{5}$/, 'Use 5-digit ZIP code'),
  pickupDate: z.string().min(1, 'Pickup date is required'),
  pickupTimeStart: z.string().optional(),
  pickupTimeEnd: z.string().optional(),

  deliveryAddressLine1: z.string().min(1, 'Delivery address is required'),
  deliveryAddressLine2: z.string().optional(),
  deliveryCity: z.string().min(1, 'Delivery city is required'),
  deliveryState: z.string().length(2, 'Use 2-letter state code'),
  deliveryZip: z.string().regex(/^\d{5}$/, 'Use 5-digit ZIP code'),
  deliveryDate: z.string().min(1, 'Delivery date is required'),
  deliveryTimeStart: z.string().optional(),
  deliveryTimeEnd: z.string().optional(),

  equipmentType: z.enum(['DRY_VAN', 'REEFER', 'FLATBED', 'STEP_DECK', 'POWER_ONLY', 'BOX_TRUCK', 'HOTSHOT', 'OTHER']),
  weight: z.number().positive('Weight must be positive'),
  commodity: z.string().optional(),
  specialInstructions: z.string().optional(),
  budgetMin: z.number().positive().optional(),
  budgetMax: z.number().positive().optional(),
}).refine((data) => {
  if (data.budgetMin && data.budgetMax) {
    return data.budgetMax >= data.budgetMin;
  }
  return true;
}, {
  message: 'Maximum budget must be greater than or equal to minimum budget',
  path: ['budgetMax'],
});

type CreateLoadForm = z.infer<typeof createLoadSchema>;

export default function CreateLoad() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateLoadForm>({
    resolver: zodResolver(createLoadSchema),
    defaultValues: {
      equipmentType: 'DRY_VAN',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: CreateLoadForm) => loadsApi.create(data),
    onSuccess: () => {
      toast.success('Load posted successfully!');
      queryClient.invalidateQueries({ queryKey: ['shipper-loads'] });
      navigate('/shipper');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error?.message || 'Failed to post load';
      toast.error(message);
    },
  });

  const onSubmit = (data: CreateLoadForm) => {
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Post New Load</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Pickup Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Pickup Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address Line 1 *
                </label>
                <input
                  {...register('pickupAddressLine1')}
                  type="text"
                  className="input-field"
                  placeholder="123 Main St"
                />
                {errors.pickupAddressLine1 && (
                  <p className="mt-1 text-sm text-red-600">{errors.pickupAddressLine1.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address Line 2
                </label>
                <input
                  {...register('pickupAddressLine2')}
                  type="text"
                  className="input-field"
                  placeholder="Suite 100"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    {...register('pickupCity')}
                    type="text"
                    className="input-field"
                    placeholder="Los Angeles"
                  />
                  {errors.pickupCity && (
                    <p className="mt-1 text-sm text-red-600">{errors.pickupCity.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State *
                  </label>
                  <input
                    {...register('pickupState')}
                    type="text"
                    className="input-field"
                    placeholder="CA"
                    maxLength={2}
                  />
                  {errors.pickupState && (
                    <p className="mt-1 text-sm text-red-600">{errors.pickupState.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code *
                  </label>
                  <input
                    {...register('pickupZip')}
                    type="text"
                    className="input-field"
                    placeholder="90001"
                    maxLength={5}
                  />
                  {errors.pickupZip && (
                    <p className="mt-1 text-sm text-red-600">{errors.pickupZip.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    {...register('pickupDate')}
                    type="date"
                    className="input-field"
                  />
                  {errors.pickupDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.pickupDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time Window
                  </label>
                  <div className="flex space-x-2">
                    <input
                      {...register('pickupTimeStart')}
                      type="time"
                      className="input-field"
                      placeholder="08:00"
                    />
                    <span className="self-center">-</span>
                    <input
                      {...register('pickupTimeEnd')}
                      type="time"
                      className="input-field"
                      placeholder="17:00"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Delivery Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address Line 1 *
                </label>
                <input
                  {...register('deliveryAddressLine1')}
                  type="text"
                  className="input-field"
                  placeholder="456 Oak Ave"
                />
                {errors.deliveryAddressLine1 && (
                  <p className="mt-1 text-sm text-red-600">{errors.deliveryAddressLine1.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address Line 2
                </label>
                <input
                  {...register('deliveryAddressLine2')}
                  type="text"
                  className="input-field"
                  placeholder="Building B"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    {...register('deliveryCity')}
                    type="text"
                    className="input-field"
                    placeholder="Phoenix"
                  />
                  {errors.deliveryCity && (
                    <p className="mt-1 text-sm text-red-600">{errors.deliveryCity.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State *
                  </label>
                  <input
                    {...register('deliveryState')}
                    type="text"
                    className="input-field"
                    placeholder="AZ"
                    maxLength={2}
                  />
                  {errors.deliveryState && (
                    <p className="mt-1 text-sm text-red-600">{errors.deliveryState.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ZIP Code *
                  </label>
                  <input
                    {...register('deliveryZip')}
                    type="text"
                    className="input-field"
                    placeholder="85001"
                    maxLength={5}
                  />
                  {errors.deliveryZip && (
                    <p className="mt-1 text-sm text-red-600">{errors.deliveryZip.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    {...register('deliveryDate')}
                    type="date"
                    className="input-field"
                  />
                  {errors.deliveryDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.deliveryDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time Window
                  </label>
                  <div className="flex space-x-2">
                    <input
                      {...register('deliveryTimeStart')}
                      type="time"
                      className="input-field"
                      placeholder="08:00"
                    />
                    <span className="self-center">-</span>
                    <input
                      {...register('deliveryTimeEnd')}
                      type="time"
                      className="input-field"
                      placeholder="17:00"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Load Details */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Load Details</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Equipment Type *
                </label>
                <select
                  {...register('equipmentType')}
                  className="input-field"
                >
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
                  Weight (lbs) *
                </label>
                <input
                  {...register('weight', { valueAsNumber: true })}
                  type="number"
                  className="input-field"
                  placeholder="40000"
                />
                {errors.weight && (
                  <p className="mt-1 text-sm text-red-600">{errors.weight.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Commodity
                </label>
                <input
                  {...register('commodity')}
                  type="text"
                  className="input-field"
                  placeholder="Electronics, Building Materials, etc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Special Instructions
                </label>
                <textarea
                  {...register('specialInstructions')}
                  rows={3}
                  className="input-field"
                  placeholder="Liftgate required, appointment needed, etc."
                />
              </div>
            </div>
          </div>

          {/* Budget */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Budget (Optional)</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Budget
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    {...register('budgetMin', { valueAsNumber: true })}
                    type="number"
                    className="input-field pl-7"
                    placeholder="2000"
                  />
                </div>
                {errors.budgetMin && (
                  <p className="mt-1 text-sm text-red-600">{errors.budgetMin.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Budget
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    {...register('budgetMax', { valueAsNumber: true })}
                    type="number"
                    className="input-field pl-7"
                    placeholder="2500"
                  />
                </div>
                {errors.budgetMax && (
                  <p className="mt-1 text-sm text-red-600">{errors.budgetMax.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/shipper')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="btn-primary"
            >
              {mutation.isPending ? 'Posting...' : 'Post Load'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

