'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ProjectForm } from '@/components/projects/ProjectForm';
import { Project } from '@/lib/types';
import { getProject } from '@/lib/firebase/projects';

export default function EditProjectPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      if (id) {
        try {
          const data = await getProject(id);
          setProject(data);
        } catch (error) {
          console.error('Failed to fetch project:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchProject();
  }, [id]);

  if (loading) {
    return <div className="p-8">Loading project...</div>;
  }

  if (!project) {
    return <div className="p-8">Project not found</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <ProjectForm initialData={project} />
    </div>
  );
}
