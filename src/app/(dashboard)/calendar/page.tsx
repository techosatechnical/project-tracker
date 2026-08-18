'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getProjects } from '@/lib/firebase/projects';
import { getSchools } from '@/lib/firebase/schools';
import { Project, School } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [projects, setProjects] = useState<Project[]>([]);
  const [schoolMap, setSchoolMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, schoolsData] = await Promise.all([
          getProjects(),
          getSchools(),
        ]);
        setProjects(projectsData);

        const map: Record<string, string> = {};
        schoolsData.forEach(s => { map[s.id] = s.name; });
        setSchoolMap(map);
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  // Create an array for the grid cells
  const days = [];
  // Empty cells before the 1st of the month
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  // Actual days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  // Helper to check if a project falls on a specific calendar day
  const getProjectsForDay = (day: number) => {
    const startOfDay = new Date(year, month, day, 0, 0, 0).getTime();
    const endOfDay = new Date(year, month, day, 23, 59, 59).getTime();

    return projects.filter(p => {
      // Prioritize eventDate. If no eventDate, fall back to submissionDate.
      const dateToUse = p.eventDate || p.submissionDate;
      if (!dateToUse) return false;
      return dateToUse >= startOfDay && dateToUse <= endOfDay;
    });
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Exhibition': return 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200';
      case 'Competition': return 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-200';
      case 'Startup Corner': return 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200';
      case 'Idea Submission': return 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-(--spacing(16)))] p-4 md:p-8 pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Calendar</h2>
        <div className="flex items-center space-x-4 self-end sm:self-auto">
          <h3 className="text-lg font-semibold text-slate-700 w-40 text-center">
            {monthName} {year}
          </h3>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 rounded-xl border bg-white shadow-sm overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Loading calendar data...
          </div>
        ) : (
          <div className="flex-1 overflow-x-auto flex flex-col">
            <div className="min-w-[700px] flex-1 flex flex-col h-full">
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/50 shrink-0">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(dayName => (
                  <div key={dayName} className="py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {dayName}
                  </div>
                ))}
              </div>
              <div className="flex-1 grid grid-cols-7 auto-rows-fr">
              {days.map((day, index) => {
                const dayProjects = day ? getProjectsForDay(day) : [];
                return (
                  <div
                    key={index}
                    className={cn(
                      "min-h-30 border-b border-r border-slate-100 transition-colors relative",
                      !day ? "bg-slate-50/30" : "bg-white hover:bg-slate-50/50",
                      // remove right border for last item in row
                      (index + 1) % 7 === 0 && "border-r-0"
                    )}
                  >
                    {day && (
                      <div className="absolute inset-0 p-2 flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between mb-1 shrink-0">
                          <span className={cn(
                            "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                            isToday(day) ? "bg-blue-600 text-white" : "text-slate-700"
                          )}>
                            {day}
                          </span>
                        </div>
                        <div className="flex-1 overflow-y-auto pr-1 flex flex-col space-y-1">
                          {dayProjects.map(project => (
                            <Link
                              key={project.id}
                              href={`/projects/${project.id}`}
                              className={cn(
                                "text-xs px-2 py-1 rounded border truncate transition-colors font-medium shrink-0",
                                getTypeColor(project.type),
                                project.status === 'Completed' && "opacity-50 line-through"
                              )}
                              title={`${project.name} - ${schoolMap[project.schoolId] || 'Unknown'}`}
                            >
                              {project.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
