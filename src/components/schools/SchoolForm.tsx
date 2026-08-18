'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { School } from '@/lib/types';
import { createSchool, updateSchool } from '@/lib/firebase/schools';

const schoolSchema = z.object({
  name: z.string().min(1, 'School name is required'),
  location: z.string().min(1, 'Location is required'),
  contactPerson: z.string().min(1, 'Contact person is required'),
  phone: z.string().min(1, 'Phone number is required'),
});

type SchoolFormValues = z.infer<typeof schoolSchema>;

interface SchoolFormProps {
  initialData?: School;
}

export function SchoolForm({ initialData }: SchoolFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SchoolFormValues>({
    resolver: zodResolver(schoolSchema),
    defaultValues: initialData || {
      name: '',
      location: '',
      contactPerson: '',
      phone: '',
    },
  });

  const onSubmit = async (data: SchoolFormValues) => {
    setLoading(true);
    setError('');
    try {
      if (initialData) {
        await updateSchool(initialData.id, data);
      } else {
        await createSchool(data);
      }
      router.push('/schools');
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? 'Edit School' : 'Add New School'}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
          
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              School Name
            </label>
            <Input id="name" {...register('name')} placeholder="Enter school name" disabled={loading} />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label htmlFor="location" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Location / Address
            </label>
            <Input id="location" {...register('location')} placeholder="Enter full address" disabled={loading} />
            {errors.location && <p className="text-sm text-red-500">{errors.location.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="contactPerson" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Contact Person
              </label>
              <Input id="contactPerson" {...register('contactPerson')} placeholder="Name of primary contact" disabled={loading} />
              {errors.contactPerson && <p className="text-sm text-red-500">{errors.contactPerson.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Phone Number
              </label>
              <Input id="phone" {...register('phone')} placeholder="Contact phone number" disabled={loading} />
              {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save School'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
