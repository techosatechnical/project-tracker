'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { SchoolForm } from '@/components/schools/SchoolForm';
import { getSchool } from '@/lib/firebase/schools';
import { School } from '@/lib/types';

export default function EditSchoolPage() {
  const params = useParams();
  const id = params.id as string;
  const [school, setSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchool = async () => {
      try {
        const data = await getSchool(id);
        setSchool(data);
      } catch (error) {
        console.error('Failed to fetch school:', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchSchool();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex-1 p-8">
        <p className="text-slate-500">Loading school details...</p>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="flex-1 p-8">
        <p className="text-red-500">School not found.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Edit School</h2>
      </div>
      <SchoolForm initialData={school} />
    </div>
  );
}
