export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'pending' | 'approved' | 'rejected';
};

export type School = {
  id: string;
  name: string;
  location: string;
  contactPerson: string;
  phone: string;
  createdAt: number;
  updatedAt: number;
};

export type ProjectStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Cancelled';
export type ProjectType = 'Exhibition' | 'Competition' | 'Startup Corner' | 'Idea Submission' | 'Other';

export type Project = {
  id: string;
  schoolId: string;
  name: string;
  type: ProjectType;
  description: string;
  eventDate: number | null; // stored as timestamp in ms
  submissionDate: number | null; // stored as timestamp in ms
  submissionUrl?: string | null;
  assignedTo: string;
  status: ProjectStatus;
  createdAt: number;
  updatedAt: number;
};
