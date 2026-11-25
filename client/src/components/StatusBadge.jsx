import React from 'react';
import { 
  Clock, 
  Bot, 
  Copy, 
  UserCheck, 
  Briefcase, 
  CheckCircle2, 
  RotateCcw, 
  AlertTriangle,
  Send,
  Eye
} from 'lucide-react';

export const StatusBadge = ({ status, size = 'md' }) => {
  const configs = {
    'Submitted': {
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Send,
      label: 'Submitted'
    },
    'Under AI Analysis': {
      bg: 'bg-purple-50 text-purple-700 border-purple-200 animate-pulse',
      icon: Bot,
      label: 'AI Analyzing'
    },
    'Duplicate Review': {
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Copy,
      label: 'Duplicate Review'
    },
    'Pending Assignment': {
      bg: 'bg-slate-100 text-slate-700 border-slate-300',
      icon: Clock,
      label: 'Pending Assignment'
    },
    'Assigned': {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: UserCheck,
      label: 'Assigned to Dept'
    },
    'Officer Accepted': {
      bg: 'bg-sky-50 text-sky-700 border-sky-200',
      icon: CheckCircle2,
      label: 'Officer Accepted'
    },
    'Work In Progress': {
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
      icon: Briefcase,
      label: 'Work In Progress'
    },
    'Resolution Submitted': {
      bg: 'bg-teal-50 text-teal-700 border-teal-200',
      icon: Eye,
      label: 'Resolution Submitted'
    },
    'Awaiting Citizen Verification': {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold',
      icon: UserCheck,
      label: 'Awaiting Citizen Verification'
    },
    'Resolved': {
      bg: 'bg-green-100 text-green-800 border-green-300 font-bold',
      icon: CheckCircle2,
      label: 'Resolved'
    },
    'Reopened': {
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: RotateCcw,
      label: 'Reopened'
    },
    'Escalated': {
      bg: 'bg-red-100 text-red-800 border-red-300 font-bold animate-pulse',
      icon: AlertTriangle,
      label: 'Escalated'
    }
  };

  const current = configs[status] || {
    bg: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: Clock,
    label: status || 'Unknown'
  };

  const Icon = current.icon;
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${sizeClasses} ${current.bg}`}>
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {current.label}
    </span>
  );
};

export default StatusBadge;
