import React, { useState, useEffect } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Search, Filter, MoreVertical, Clock, CheckCircle, XCircle, Star, Mail, Download } from 'lucide-react';
import { recruiterApi } from '../services/recruiterApi';

const JobApplicationTable = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const response = await recruiterApi.getCompanyJobApps();
      setApplications(response.data.applications || demoApplications);
    } catch (error) {
      console.error('Failed to load applications:', error);
      // Demo data
      setApplications(demoApplications);
    } finally {
      setLoading(false);
    }
  };

  const demoApplications = [
    {
      id: 1,
      candidate: 'John Doe',
      job_title: 'Senior Frontend Developer',
      status: 'shortlisted',
      applied_at: '2024-01-15T10:30:00Z',
      current_stage: 'technical_interview',
    },
    {
      id: 2,
      candidate: 'Jane Smith',
      job_title: 'Data Scientist',
      status: 'interview',
      applied_at: '2024-01-14T14:20:00Z',
      current_stage: 'phone_screen',
    },
    // ... more demo data
  ];

  const columns = [
    {
      accessorKey: 'candidate',
      header: 'Candidate',
      cell: info => info.getValue(),
    },
    {
      accessorKey: 'job_title',
      header: 'Position',
      cell: info => info.getValue(),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status;
        const colors = {
          pending: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
          reviewing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
          shortlisted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200',
          interview: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200',
          offered: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
          rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200',
        };
        return (
          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold capitalize ${colors[status] || colors.pending}`}>
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: 'applied_at',
      header: 'Applied',
      cell: ({ getValue }) => new Date(getValue()).toLocaleDateString(),
    },
    {
      accessorKey: 'current_stage',
      header: 'Stage',
      cell: ({ getValue }) => (
        <span className="text-sm font-medium capitalize">{getValue()}</span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Mail size={16} className="text-gray-500 hover:text-blue-600 dark:hover:text-blue-400" />
          </button>
          <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <Star size={16} className="text-gray-500 hover:text-yellow-500" />
          </button>
          <div className="relative">
            <MoreVertical size={16} className="text-gray-500 cursor-pointer hover:text-gray-900 dark:hover:text-white p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" />
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 py-1">
              <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                View Profile
              </button>
              <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                Schedule Interview
              </button>
              <button className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                Move Stage
              </button>
              <button 
                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                onClick={() => handleReject(row.original.id, row.original.candidate)}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      ),
      size: 80,
    },
  ];

  const handleReject = async (applicationId, candidateName) => {
    if (!confirm(`Reject application from ${candidateName}?`)) return;
    
    try {
      const response = await fetch('/api/jobs/reject/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add auth token if available
          ...(localStorage.getItem('token') && { Authorization: `Token ${localStorage.getItem('token')}` }),
        },
        body: JSON.stringify({
          application_id: applicationId,
          notes: 'Rejected by recruiter via dashboard'
        })
      });
      
      const data = await response.json();
      if (data.success) {
        loadApplications(); // Refresh table
        alert('Application rejected');
      } else {
        alert(data.error || 'Failed to reject application');
      }
    } catch (error) {
      console.error('Reject error:', error);
      alert('Network error');
    }
  };

  const table = useReactTable({
    data: applications,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Job Applications</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{applications.length} applications across all roles</p>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview">Interview</option>
            <option value="offered">Offered</option>
            <option value="rejected">Rejected</option>
          </select>
          <button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 rounded-b-3xl shadow-sm">
        <div className="text-sm text-gray-700 dark:text-gray-400">
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
          {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, applications.length)} of{' '}
          {applications.length} applications
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm transition-all"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Page {table.getState().pagination.pageIndex + 1}
          </span>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm transition-all"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobApplicationTable;

