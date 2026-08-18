import { SchoolForm } from '@/components/schools/SchoolForm';

export default function NewSchoolPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Add School</h2>
      </div>
      <SchoolForm />
    </div>
  );
}
