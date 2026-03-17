import React, { useState, useEffect } from 'react';
import { Star, User, Mail, FileText, Clock, MapPin, GraduationCap, Search } from 'lucide-react';
import { recruiterApi } from '../services/recruiterApi';

const CandidateShortlistPanel = () => {
  const [shortlists, setShortlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadShortlists();
  }, []);

  const loadShortlists = async () => {
    try {
      const response = await recruiterApi.getCandidates({ page: 1 });
      const candidates = response?.data?.candidates || [];
      const shortlisted = candidates
        .filter((candidate) => candidate.is_shortlisted)
        .map((candidate) => ({
          id: candidate.id,
          name: candidate.username,
          role: 'Candidate',
          company: 'N/A',
          score: candidate.average_interview_score || 0,
          priority: (candidate.average_interview_score || 0) >= 85 ? 'high' : 'medium',
          shortlistedAt: 'Recently',
          notes: 'Shortlisted from candidate database.',
          skills: ['Interview Ready'],
          location: 'Not specified',
          coursesCompleted: candidate.courses_completed || 0,
        }));

      setShortlists(shortlisted);
    } catch (error) {
      console.error('Failed to load shortlists:', error);
      setShortlists([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredShortlists = shortlists.filter((shortlist) => {
    const matchesSearch = shortlist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          shortlist.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = filterPriority === 'all' || shortlist.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-96">
        {Array(6).fill().map((_, i) => (
          <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-2xl h-64" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Shortlisted Candidates</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {filteredShortlists.length} of {shortlists.length} candidates
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl w-64 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          <select 
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          <button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
            Export List
          </button>
        </div>
      </div>

      {/* Shortlist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        {filteredShortlists.map((shortlist) => (
          <ShortlistCard key={shortlist.id} shortlist={shortlist} onShortlistToggle={loadShortlists} />
        ))}
      </div>

      {filteredShortlists.length === 0 && (
        <div className="text-center py-24 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-3xl">
          <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No shortlisted candidates</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Shortlist promising candidates from the database to keep track of top talent for your roles.
          </p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all">
            Browse Candidates
          </button>
        </div>
      )}
    </div>
  );
};

const ShortlistCard = ({ shortlist, onShortlistToggle }) => {
  return (
    <div className="group bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-3xl p-8 shadow-lg hover:shadow-2xl border border-gray-100 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800 transition-all duration-300 overflow-hidden relative">
      {/* Priority Badge */}
      <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${
        shortlist.priority === 'high' 
          ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg' 
          : shortlist.priority === 'medium'
            ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 shadow-md' 
            : 'bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300'
      }`}>
        {shortlist.priority.toUpperCase()}
      </div>

      {/* Avatar & Header */}
      <div className="flex items-start space-x-4 mb-6">
        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
          <span className="text-2xl font-bold text-white">{shortlist.name.split(' ').map(n => n[0]).join('')}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-xl font-bold text-gray-900 dark:text-white truncate mb-1">{shortlist.name}</h4>
          <p className="text-gray-600 dark:text-gray-400 font-medium capitalize">{shortlist.role}</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-2xl">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{shortlist.score}%</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Interview Score</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{shortlist.coursesCompleted || 0}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Courses</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{shortlist.shortlistedAt}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Shortlisted</div>
        </div>
      </div>

      {/* Skills */}
      <div className="mb-6">
        <div className="flex items-center mb-3">
          <GraduationCap className="w-5 h-5 text-gray-500 mr-2" />
          <h5 className="font-semibold text-gray-900 dark:text-white text-sm">Top Skills</h5>
        </div>
        <div className="flex flex-wrap gap-2">
          {shortlist.skills.slice(0, 5).map((skill, index) => (
            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200 text-xs rounded-full font-medium">
              {skill}
            </span>
          ))}
          {shortlist.skills.length > 5 && (
            <span className="px-3 py-1 bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 text-xs rounded-full font-medium">
              +{shortlist.skills.length - 5} more
            </span>
          )}
        </div>
      </div>

      {/* Location & Notes */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center text-sm">
          <MapPin className="w-4 h-4 text-gray-500 mr-2" />
          <span className="text-gray-600 dark:text-gray-400">{shortlist.location}</span>
        </div>
        <div className="text-sm">
          <span className="font-medium text-gray-900 dark:text-white">Notes:</span>
          <p className="text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{shortlist.notes}</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-3 pt-4 border-t border-gray-100 dark:border-gray-700">
        <button className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-3 px-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all">
          Schedule Interview
        </button>
        <button className="p-3 bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/50 dark:hover:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-xl hover:shadow-md transition-all">
          <Mail className="w-5 h-5" />
        </button>
        <button className="p-3 bg-orange-100 hover:bg-orange-200 dark:bg-orange-900/50 dark:hover:bg-orange-800 text-orange-800 dark:text-orange-200 rounded-xl hover:shadow-md transition-all">
          <FileText className="w-5 h-5" />
        </button>
        <button 
          onClick={() => onShortlistToggle()}
          className={`p-3 ${
            shortlist.priority === 'high'
              ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300'
          } rounded-xl hover:shadow-md transition-all`}
        >
          <Star className="w-5 h-5" fill={shortlist.priority === 'high' ? "currentColor" : "none"} />
        </button>
      </div>
    </div>
  );
};

export default CandidateShortlistPanel;

