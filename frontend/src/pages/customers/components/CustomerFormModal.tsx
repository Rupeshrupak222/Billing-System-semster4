import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { customerApi } from '@/lib/api';

const customerSchema = z.object({
  name:     z.string().min(2, 'Name is required'),
  company:  z.string().optional(),
  email:    z.string().email('Invalid email').optional().or(z.literal('')),
  phone:    z.string().min(10, 'Phone must be at least 10 digits'),
  gst:      z.string().optional(),
  pan:      z.string().optional(),
  address:  z.string().optional(),
  city:     z.string().optional(),
  state:    z.string().optional(),
  pincode:  z.string().optional(),
});
type CustomerForm = z.infer<typeof customerSchema>;

interface CustomerFormModalProps {
  customer?: {
    id: string;
    name: string;
    company?: string;
    email?: string;
    phone?: string;
    gst?: string;
  } | null;
  onClose: () => void;
  onSaved: () => void;
}

const labelCls = 'text-xs font-medium text-gray-600';
const inputCls = 'border-gray-200 bg-gray-50 focus-visible:ring-violet-400 focus-visible:border-violet-400';

export default function CustomerFormModal({ customer, onClose, onSaved }: CustomerFormModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer ? {
      name:    customer.name,
      company: customer.company ?? '',
      email:   customer.email   ?? '',
      phone:   customer.phone   ?? '',
      gst:     customer.gst     ?? '',
    } : {},
  });

  const onSubmit = async (data: CustomerForm) => {
    setError('');
    try {
      setSubmitting(true);
      if (customer) {
        await customerApi.update(customer.id, data);
      } else {
        await customerApi.create(data);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to save customer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-lg bg-background p-6 shadow-xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">
            {customer ? 'Edit Customer' : 'Add New Customer'}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>Customer Name *</Label>
              <Input className={inputCls} {...register('name')} placeholder="Full Name" />
              {errors.name && <p className="text-[11px] text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company Name</Label>
              <Input id="company" {...register('company')} placeholder="Company" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} placeholder="email@example.com" />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" {...register('phone')} placeholder="9876543210" />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>GST Number</Label>
              <Input className={inputCls} {...register('gst')} placeholder="29ABCDE1234F1Z5" />
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>PAN Number</Label>
              <Input className={inputCls} {...register('pan')} placeholder="ABCDE1234F" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className={labelCls}>Address</Label>
            <Input className={inputCls} {...register('address')} placeholder="Street Address" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>City</Label>
              <Input className={inputCls} {...register('city')} placeholder="City" />
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>State</Label>
              <Input className={inputCls} {...register('state')} placeholder="State" />
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>Pincode</Label>
              <Input className={inputCls} {...register('pincode')} placeholder="560001" />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting}>
              {submitting
                ? <><Loader2 size={14} className="mr-2 animate-spin" />Saving...</>
                : customer ? 'Update Customer' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

