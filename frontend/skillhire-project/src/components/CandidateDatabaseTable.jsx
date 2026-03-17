import React, { useState, useEffect, useMemo } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Search, Filter, MoreVertical, Star, Mail } from 'lucide-react';
import { recruiterApi } from '../services/recruiterApi';

const CandidateDatabaseTable = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      const response = await recruiterApi.getCandidates({ page: 1 });
      setCandidates(response.data.candidates || []);
    } catch (error) {
      console.error('Failed to load candidates:', error);
      // Fallback demo data
      setCandidates([
        { id: 1, username: 'john_doe', average_score: 85, courses_completed: 12, is_shortlisted: true },
        { id: 2, username: 'jane_smith', average_score: 92, courses_completed: 18, is_shortlisted: false },
        { id: 3, username: 'mike_wilson', average_score: 78, courses_completed: 8, is_shortlisted: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'username',
        header: 'Candidate',
        cell: ({ row }) => (
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">{row.original.username.charAt(0).toUpperCase()}</span>
            </div>
            <span className="font-medium text-gray-900 dark:text-white">{row.original.username}</span>
          </div>
        ),
      },
      {
        accessorKey: 'average_interview_score',
        header: 'Interview Score',
        cell: ({ row }) => (
          <div className="flex items-center space-x-1">
            <div className="w-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{ width: `${row.original.average_interview_score}%` }}
              />
            </div>
            <span>{row.original.average_interview_score}%</span>
          </div>
        ),
      },
      {
        accessorKey: 'courses_completed',
        header: 'Courses',
        cell: ({ row }) => (
          <div className="flex items-center">
            <span className="text-sm font-medium">{row.original.courses_completed}</span>
            <div className="ml-2 w-2 h-2 bg-green-500 rounded-full" />
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
            <button className={`p-2 rounded-lg transition-colors ${
              row.original.is_shortlisted
                ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
            }`}>
              <Star size={16} fill={row.original.is_shortlisted ? "currentColor" : "none"} />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              <Mail size={16} />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              <MoreVertical size={16} />
            </button>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: candidates,
    columns,
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading candidates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Candidate Database</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{candidates.length} candidates</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(String(e.target.value))}
              className="pl-11 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-72 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Search candidates..."
            />
          </div>
          <button className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:shadow-md transition-all text-sm font-medium text-gray-700 dark:text-gray-300">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all">
            + Add Candidate
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-5 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {table.getRowModel().rows.map(row => (
                <tr 
                  key={row.id} 
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer group"
                >
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-5 text-sm">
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
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-700 dark:text-gray-400">
          Showing <span className="font-semibold">{table.getState().pagination.pageSize * table.getState().pagination.pageIndex + 1}</span> to{' '}
          <span className="font-semibold">{Math.min(
            table.getState().pagination.pageSize * (table.getState().pagination.pageIndex + 1),
            table.getFilteredRowModel().rows.length
          )}</span> of{' '}
          <span className="font-semibold">{table.getFilteredRowModel().rows.length}</span> results
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-3 py-2 text-sm text-gray-700 dark:text-gray-400">
            Page{' '}
            <strong>
              {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </strong>
          </span>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default CandidateDatabaseTable;

