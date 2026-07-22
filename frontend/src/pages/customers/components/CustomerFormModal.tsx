import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import api from '@/lib/api';

const customerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  company: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().min(10, 'Phone must be 10 digits'),
  gst: z.string().optional(), pan: z.string().optional(),
  address: z.string().optional(), city: z.string().optional(),
  state: z.string().optional(), pincode: z.string().optional(),
});
type CustomerForm = z.infer<typeof customerSchema>;

interface CustomerFormModalProps {
  customer?: { id: string; name: string; company: string; email: string; phone: string; gst: string; } | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const inputCls = 'border-gray-200 bg-gray-50 focus-visible:ring-violet-400 focus-visible:border-violet-400 text-sm';
const labelCls = 'text-xs font-medium text-gray-600';

export default function CustomerFormModal({ customer, onClose, onSuccess }: CustomerFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer ? { name: customer.name, company: customer.company, email: customer.email, phone: customer.phone, gst: customer.gst } : {},
  });

  const onSubmit = async (data: CustomerForm) => {
    setIsLoading(true);
    try {
      if (customer) {
        await api.put(`/customers/${customer.id}`, data);
        toast({ title: 'Customer updated successfully' });
      } else {
        await api.post('/customers', data);
        toast({ title: 'Customer created successfully' });
      }
      onSuccess?.();
      onClose();
    } catch (error: unknown) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Something went wrong', variant: 'destructive' });
    } finally { setIsLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">{customer ? 'Edit Customer' : 'Add New Customer'}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{customer ? 'Update customer details' : 'Fill in the details below'}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 transition">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>Customer Name *</Label>
              <Input className={inputCls} {...register('name')} placeholder="Full Name" />
              {errors.name && <p className="text-[11px] text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>Company Name</Label>
              <Input className={inputCls} {...register('company')} placeholder="Company" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>Email</Label>
              <Input className={inputCls} type="email" {...register('email')} placeholder="email@example.com" />
              {errors.email && <p className="text-[11px] text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>Phone *</Label>
              <Input className={inputCls} {...register('phone')} placeholder="+91 9876543210" />
              {errors.phone && <p className="text-[11px] text-red-500">{errors.phone.message}</p>}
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

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}
              className="flex-1 border-gray-200 text-gray-600 hover:border-violet-400 hover:text-violet-600">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}
              className="flex-1 text-white font-semibold bg-violet-600 hover:bg-violet-700">
              {isLoading ? 'Saving…' : customer ? 'Update Customer' : 'Create Customer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
