// TypeScript Types for the Application

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'Admin' | 'Volunteer' | 'NGO Staff';
  created_at: string;
}

export interface Conflict {
  id: number;
  name: string;
  region: string;
  country: string;
  start_date: string;
  end_date: string | null;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Active' | 'Resolved' | 'Escalating' | 'Contained';
  affected_population: number;
  camp_count?: number;
  refugee_count?: number;
  created_at: string;
}

export interface ReliefCamp {
  id: number;
  name: string;
  location: string;
  capacity: number;
  current_occupancy: number;
  occupancy_percentage?: number;
  medical_support: boolean;
  food_supply_status: 'Adequate' | 'Low' | 'Critical' | 'None';
  conflict_id: number;
  conflict_name?: string;
  conflict_severity?: string;
  created_at: string;
}

export interface Refugee {
  id: number;
  full_name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  origin_region: string;
  health_status: 'Good' | 'Fair' | 'Poor' | 'Critical';
  camp_id: number;
  camp_name?: string;
  camp_location?: string;
  created_at: string;
}

export interface AidDistribution {
  id: number;
  aid_type: string;
  quantity: number;
  distribution_date: string;
  distributed_by: string;
  camp_id: number;
  camp_name?: string;
  camp_location?: string;
  created_at: string;
}

export interface Volunteer {
  id: number;
  full_name: string;
  skills: string;
  availability_status: 'Available' | 'Busy' | 'On Leave' | 'Unavailable';
  assigned_camp: number | null;
  camp_name?: string;
  camp_location?: string;
  created_at: string;
}

export interface NGO {
  id: number;
  ngo_name: string;
  contact_email: string;
  phone: string;
  focus_area: string;
  created_at: string;
}

export interface EmergencyRequest {
  id: number;
  request_type: string;
  urgency_level: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
  request_date: string;
  status: 'Pending' | 'In Progress' | 'Resolved' | 'Cancelled';
  camp_id: number;
  camp_name?: string;
  camp_location?: string;
  days_pending?: number;
  created_at: string;
}

export interface DashboardStats {
  activeConflicts: number;
  totalRefugees: number;
  totalCamps: number;
  totalAidDelivered: number;
  activeVolunteers: number;
  pendingEmergencies: number;
  totalCapacity: number;
  totalOccupancy: number;
  occupancyRate: number;
  criticalAlerts: number;
}

export interface Alert {
  emergencyAlerts: EmergencyRequest[];
  foodAlerts: ReliefCamp[];
  overcrowdedAlerts: ReliefCamp[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: Pagination;
  timestamp: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  role: string;
}
