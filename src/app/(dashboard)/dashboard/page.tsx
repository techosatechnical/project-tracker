'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSchools } from '@/lib/firebase/schools';
import { getProjects } from '@/lib/firebase/projects';
import { Project, School } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schoolsData, projectsData] = await Promise.all([
          getSchools(),
          getProjects(),
        ]);
        setSchools(schoolsData);
        setProjects(projectsData);
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalSchools = schools.length;
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  
  const now = Date.now();
  const oneWeekFromNow = now + 7 * 24 * 60 * 60 * 1000;

  const dueThisWeek = projects.filter(p => {
    if (!p.submissionDate) return false;
    return p.submissionDate >= now && p.submissionDate <= oneWeekFromNow && p.status !== 'Completed' && p.status !== 'Cancelled';
  }).length;


  const schoolMap: Record<string, string> = {};
  schools.forEach(s => {
    schoolMap[s.id] = s.name;
  });

  const upcomingProjects = projects
    .filter(p => p.status === 'In Progress' || p.status === 'Not Started')
    .sort((a, b) => {
      const dateA = a.eventDate || Infinity;
      const dateB = b.eventDate || Infinity;
      return dateA - dateB;
    })
    .slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Not Started': return 'bg-slate-100 text-slate-800 border-slate-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Schools</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{loading ? '--' : totalSchools}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Active Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{loading ? '--' : activeProjects}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Due This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{loading ? '--' : dueThisWeek}</div>
          </CardContent>
        </Card>

      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Upcoming Projects</h2>
          <Link href="/projects">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </div>
        
        <div className="rounded-md border bg-white overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading upcoming projects...</div>
          ) : upcomingProjects.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No upcoming projects found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-3 font-medium">Project Name</th>
                    <th className="px-6 py-3 font-medium">School</th>
                    <th className="px-6 py-3 font-medium">Type</th>
                    <th className="px-6 py-3 font-medium">Event Date</th>
                    <th className="px-6 py-3 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {upcomingProjects.map((project) => (
                    <tr key={project.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        <Link href={`/projects/${project.id}`} className="hover:underline text-blue-600">
                          {project.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4">{schoolMap[project.schoolId] || 'Unknown'}</td>
                      <td className="px-6 py-4">{project.type}</td>
                      <td className="px-6 py-4">
                        {project.eventDate ? new Date(project.eventDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                          {project.status}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
