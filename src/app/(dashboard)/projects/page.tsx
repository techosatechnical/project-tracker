'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Project, School } from '@/lib/types';
import { getProjects, deleteProject } from '@/lib/firebase/projects';
import { getSchools } from '@/lib/firebase/schools';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [schools, setSchools] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [schoolFilter, setSchoolFilter] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, schoolsData] = await Promise.all([
          getProjects(),
          getSchools()
        ]);
        
        setProjects(projectsData);
        
        const schoolMap: Record<string, string> = {};
        schoolsData.forEach(school => {
          schoolMap[school.id] = school.name;
        });
        setSchools(schoolMap);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      try {
        await deleteProject(id);
        setProjects(projects.filter(p => p.id !== id));
      } catch (error) {
        console.error('Failed to delete project:', error);
        alert('Failed to delete project');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Projects</h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
          <Input
            type="search"
            placeholder="Search projects..."
            className="pl-8 bg-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Types</option>
          <option value="Exhibition">Exhibition</option>
          <option value="Competition">Competition</option>
          <option value="Startup Corner">Startup Corner</option>
          <option value="Idea Submission">Idea Submission</option>
          <option value="Hackathon">Hackathon</option>
        </select>
        <select
          className="h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2"
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
        >
          <option value="All">All Schools</option>
          {Object.entries(schools).map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-slate-500">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="text-slate-500">No projects found. Add your first project!</p>
        ) : (
          projects
            .filter((project) => {
              const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
              const matchesType = typeFilter === 'All' || project.type === typeFilter;
              const matchesSchool = schoolFilter === 'All' || project.schoolId === schoolFilter;
              return matchesSearch && matchesStatus && matchesType && matchesSchool;
            })
            .map((project) => (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <CardTitle className="text-xl font-bold">{project.name}</CardTitle>
                <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                  {project.status}
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm font-medium text-blue-600 mb-4">{schools[project.schoolId] || 'Unknown School'}</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Type:</span>
                    <span className="font-medium">{project.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned To:</span>
                    <span className="font-medium">{project.assignedTo}</span>
                  </div>
                  {project.eventDate && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Event Date:</span>
                      <span className="font-medium">{new Date(project.eventDate).toLocaleDateString('en-GB')}</span>
                    </div>
                  )}
                  {project.submissionUrl && (
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-slate-500">Link:</span>
                      <a href={project.submissionUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:text-blue-800 underline underline-offset-2">
                        View Submission
                      </a>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end space-x-2">
                  <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" onClick={() => handleDelete(project.id)}>
                    Delete
                  </Button>
                  <Link href={`/projects/${project.id}`}>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
