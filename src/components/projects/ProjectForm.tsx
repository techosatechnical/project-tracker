'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Project, School, ProjectType, ProjectStatus } from '@/lib/types';
import { createProject, updateProject } from '@/lib/firebase/projects';
import { getSchools } from '@/lib/firebase/schools';

const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  schoolId: z.string().min(1, 'School is required'),
  type: z.enum(['Exhibition', 'Competition', 'Startup Corner', 'Idea Submission', 'Other'] as const),
  status: z.enum(['Not Started', 'In Progress', 'Completed', 'Cancelled'] as const),
  description: z.string().min(1, 'Description is required'),
  assignedTo: z.string().min(1, 'Assigned to is required'),
  eventDate: z.string().optional(),
  submissionDate: z.string().optional(),
  submissionUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

interface ProjectFormProps {
  initialData?: Project;
}

export function ProjectForm({ initialData }: ProjectFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [schools, setSchools] = useState<School[]>([]);

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const data = await getSchools();
        setSchools(data);
      } catch (err) {
        console.error('Failed to fetch schools:', err);
      }
    };
    fetchSchools();
  }, []);

  const formatDateForInput = (timestamp: number | null) => {
    if (!timestamp) return '';
    return new Date(timestamp).toISOString().split('T')[0];
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: initialData?.name || '',
      schoolId: initialData?.schoolId || '',
      type: initialData?.type || 'Other',
      status: initialData?.status || 'Not Started',
      description: initialData?.description || '',
      assignedTo: initialData?.assignedTo || '',
      eventDate: formatDateForInput(initialData?.eventDate || null),
      submissionDate: formatDateForInput(initialData?.submissionDate || null),
      submissionUrl: initialData?.submissionUrl || '',
    },
  });

  const selectedType = watch('type');

  const onSubmit = async (data: ProjectFormValues) => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...data,
        eventDate: data.eventDate ? new Date(data.eventDate).getTime() : null,
        submissionDate: data.submissionDate ? new Date(data.submissionDate).getTime() : null,
      };

      if (initialData) {
        await updateProject(initialData.id, payload);
      } else {
        await createProject(payload);
      }
      router.push('/projects');
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const selectClasses = "flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? 'Edit Project' : 'Add New Project'}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium leading-none">
                Project Name
              </label>
              <Input id="name" {...register('name')} placeholder="Enter project name" disabled={loading} />
              {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="schoolId" className="text-sm font-medium leading-none">
                School
              </label>
              <select id="schoolId" {...register('schoolId')} className={selectClasses} disabled={loading || schools.length === 0}>
                <option value="">Select a school</option>
                {schools.map(school => (
                  <option key={school.id} value={school.id}>{school.name}</option>
                ))}
              </select>
              {errors.schoolId && <p className="text-sm text-red-500">{errors.schoolId.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="type" className="text-sm font-medium leading-none">
                Project Type
              </label>
              <select id="type" {...register('type')} className={selectClasses} disabled={loading}>
                <option value="Exhibition">Exhibition</option>
                <option value="Competition">Competition</option>
                <option value="Startup Corner">Startup Corner</option>
                <option value="Idea Submission">Idea Submission</option>
                <option value="Other">Other</option>
              </select>
              {errors.type && <p className="text-sm text-red-500">{errors.type.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium leading-none">
                Status
              </label>
              <select id="status" {...register('status')} className={selectClasses} disabled={loading}>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {errors.status && <p className="text-sm text-red-500">{errors.status.message}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="assignedTo" className="text-sm font-medium leading-none">
                Assigned To
              </label>
              <Input id="assignedTo" {...register('assignedTo')} placeholder="Person or team" disabled={loading} />
              {errors.assignedTo && <p className="text-sm text-red-500">{errors.assignedTo.message}</p>}
            </div>

            {selectedType !== 'Idea Submission' && (
              <div className="space-y-2">
                <label htmlFor="eventDate" className="text-sm font-medium leading-none">
                  Event Date
                </label>
                <Input id="eventDate" type="date" {...register('eventDate')} disabled={loading} />
                {errors.eventDate && <p className="text-sm text-red-500">{errors.eventDate.message}</p>}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="submissionDate" className="text-sm font-medium leading-none">
                {selectedType === 'Idea Submission' ? 'Idea Submission Date' : 'Submission Date'}
              </label>
              <Input id="submissionDate" type="date" {...register('submissionDate')} disabled={loading} />
              {errors.submissionDate && <p className="text-sm text-red-500">{errors.submissionDate.message}</p>}
            </div>

            {selectedType === 'Idea Submission' && (
              <div className="space-y-2">
                <label htmlFor="submissionUrl" className="text-sm font-medium leading-none">
                  Submission Link (Google Drive, Docs, etc.)
                </label>
                <Input id="submissionUrl" type="url" {...register('submissionUrl')} placeholder="https://..." disabled={loading} />
                {errors.submissionUrl && <p className="text-sm text-red-500">{errors.submissionUrl.message}</p>}
              </div>
            )}
          </div>

          <div className="space-y-2 mt-4">
            <label htmlFor="description" className="text-sm font-medium leading-none">
              Description
            </label>
            <textarea
              id="description"
              {...register('description')}
              placeholder="Enter project description"
              disabled={loading}
              className={selectClasses + " h-24 resize-none py-2"}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

        </CardContent>
        <CardFooter className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Project'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
