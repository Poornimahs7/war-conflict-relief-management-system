// Utility Functions

export const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (dateString: string): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatNumber = (num: number): string => {
  if (num === undefined || num === null) return '0';
  return num.toLocaleString('en-US');
};

export const getSeverityColor = (severity: string): string => {
  switch (severity) {
    case 'Critical': return 'text-emergency-red bg-emergency-red/10 border-emergency-red/20';
    case 'High': return 'text-orange-700 bg-emergency-orange/10 border-emergency-orange/20';
    case 'Medium': return 'text-yellow-700 bg-emergency-yellow/10 border-emergency-yellow/20';
    case 'Low': return 'text-success-green bg-success-green/10 border-success-green/20';
    default: return 'text-slate-600 bg-slate-100 border-slate-200';
  }
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'Active':
    case 'Resolved':
      return 'text-success-green bg-success-green/10 border-success-green/20';
    case 'Escalating':
    case 'Pending':
      return 'text-emergency-red bg-emergency-red/10 border-emergency-red/20';
    case 'In Progress':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'Contained':
    case 'Cancelled':
      return 'text-slate-600 bg-slate-100 border-slate-200';
    default: return 'text-slate-600 bg-slate-100 border-slate-200';
  }
};

export const getUrgencyColor = (urgency: string): string => {
  switch (urgency) {
    case 'Critical': return 'text-emergency-red bg-emergency-red/10 border-emergency-red/20';
    case 'High': return 'text-orange-700 bg-emergency-orange/10 border-emergency-orange/20';
    case 'Medium': return 'text-yellow-700 bg-emergency-yellow/10 border-emergency-yellow/20';
    case 'Low': return 'text-success-green bg-success-green/10 border-success-green/20';
    default: return 'text-slate-600 bg-slate-100 border-slate-200';
  }
};

export const getHealthColor = (health: string): string => {
  switch (health) {
    case 'Good': return 'text-success-green bg-success-green/10 border-success-green/20';
    case 'Fair': return 'text-yellow-700 bg-emergency-yellow/10 border-emergency-yellow/20';
    case 'Poor': return 'text-orange-700 bg-emergency-orange/10 border-emergency-orange/20';
    case 'Critical': return 'text-emergency-red bg-emergency-red/10 border-emergency-red/20';
    default: return 'text-slate-600 bg-slate-100 border-slate-200';
  }
};

export const getFoodStatusColor = (status: string): string => {
  switch (status) {
    case 'Adequate': return 'text-success-green bg-success-green/10 border-success-green/20';
    case 'Low': return 'text-yellow-700 bg-emergency-yellow/10 border-emergency-yellow/20';
    case 'Critical': return 'text-orange-700 bg-emergency-orange/10 border-emergency-orange/20';
    case 'None': return 'text-emergency-red bg-emergency-red/10 border-emergency-red/20';
    default: return 'text-slate-600 bg-slate-100 border-slate-200';
  }
};

export const getAvailabilityColor = (status: string): string => {
  switch (status) {
    case 'Available': return 'text-success-green bg-success-green/10 border-success-green/20';
    case 'Busy': return 'text-orange-700 bg-emergency-orange/10 border-emergency-orange/20';
    case 'On Leave': return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'Unavailable': return 'text-slate-600 bg-slate-100 border-slate-200';
    default: return 'text-slate-600 bg-slate-100 border-slate-200';
  }
};

export const truncateText = (text: string, maxLength: number = 50): string => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const classNames = (...classes: (string | boolean | undefined)[]): string => {
  return classes.filter(Boolean).join(' ');
};
