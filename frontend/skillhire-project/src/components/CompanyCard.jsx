
import React, { useMemo, useState } from 'react';
import { MapPin, Users, DollarSign, ArrowUpRight } from 'lucide-react';

const FIXED_LOGO_MAP = {
  google: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
  meta: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Meta_Platforms_Inc._logo.svg',
};

const CompanyCard = ({ company, onViewDetails, isApplied = false, onToggleApplied }) => {
  const [logoIndex, setLogoIndex] = useState(0);

  const logoCandidates = useMemo(() => {
    const candidates = [];
    const pushIfValid = (url) => {
      if (typeof url !== 'string') {
        return;
      }
      const normalized = url.trim();
      if (!normalized) {
        return;
      }
      if (normalized.includes('logo.clearbit.com')) {
        return;
      }
      if (!candidates.includes(normalized)) {
        candidates.push(normalized);
      }
    };

    const normalizedCompany = (company.company || '').trim().toLowerCase();
    pushIfValid(FIXED_LOGO_MAP[normalizedCompany]);

    pushIfValid(company.company_logo);

    if (company.website) {
      try {
        const domain = new URL(company.website).hostname.replace(/^www\./, '');
        pushIfValid(`https://unavatar.io/${domain}`);
      } catch {
        // Ignore invalid website URL.
      }
    }

    const companyDomain = (company.company || '').trim().toLowerCase().replace(/\s+/g, '');
    if (companyDomain) {
      pushIfValid(`https://unavatar.io/${companyDomain}.com`);
    }

    return candidates;
  }, [company.company_logo, company.website, company.company]);

  const logoSrc = logoCandidates[logoIndex] || '';

  const handleLogoError = () => {
    setLogoIndex((prev) => prev + 1);
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      {/* Top Section - Logo & Name */}
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0">
          {logoSrc ? (
            <img 
              src={logoSrc}
              alt={company.company} 
              className="w-full h-full object-contain p-1"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={handleLogoError}
            />
          ) : (
            <span className="text-2xl font-bold text-gray-400">
              {company.company?.[0] || 'C'}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg text-gray-900 truncate">
            {company.company || company.title}
          </h3>
          <p className="text-sm text-gray-500 truncate">
            {company.industry || company.role || 'Technology Services'}
          </p>
        </div>
      </div>

      {/* Middle Information Section */}
      <div className="space-y-3 mb-4">
        {/* Location */}
        <div className="flex items-center gap-2 text-gray-600">
          <MapPin className="w-4 h-4 flex-shrink-0 text-blue-500" />
          <span className="text-sm">{company.location || 'Multiple Locations'}</span>
        </div>

        {/* Company Size */}
        <div className="flex items-center gap-2 text-gray-600">
          <Users className="w-4 h-4 flex-shrink-0 text-green-500" />
          <span className="text-sm">
            {company.size ||
              (company.experience_level === 'entry'
                ? '100-500'
                : company.experience_level === 'senior'
                  ? '5000+'
                  : '1000-5000')}
          </span>
        </div>

        {/* Average Package */}
        <div className="flex items-center gap-2 text-gray-600">
          <DollarSign className="w-4 h-4 flex-shrink-0 text-orange-500" />
          <span className="text-sm">
            Avg: {company.salary_range || company.avgPackage || '4-6 LPA'}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
        {company.description || 'Join our team and work on cutting-edge projects with talented professionals.'}
      </p>

      {/* Tags Section */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <span className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-md">
          {company.type || (company.work_mode === 'remote' ? 'Remote' : 'Private')}
        </span>
        <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-md">
          Hiring {company.hiringYear || new Date().getFullYear()}
        </span>
        {company.job_type && (
          <span className="px-3 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded-md capitalize">
            {company.job_type.replace('_', ' ')}
          </span>
        )}
      </div>

      {/* Deadline Badge if present */}
      {company.application_deadline && (
        <div className="flex items-center gap-1 mb-3 p-2 bg-gray-50 rounded-lg">
          <div className={`w-2 h-2 rounded-full ${new Date(company.application_deadline) < new Date() ? 'bg-red-500' : 'bg-yellow-500'}`} />
          <span className={`text-xs font-medium ${new Date(company.application_deadline) < new Date() ? 'text-red-600' : 'text-yellow-700'}`}>
            {new Date(company.application_deadline) < new Date() ? 'Expired' : 'Deadline'} {formatDate(company.application_deadline)}
          </span>
        </div>
      )}

      {/* Primary Action Buttons */}
      <div className="flex gap-2">
        {company.official_url ? (
          <a
            href={company.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${onToggleApplied ? 'flex-[2]' : 'flex-1'} bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2`}
          >
            Apply Now
            <ArrowUpRight className="w-4 h-4" />
          </a>
        ) : (
          <button
            onClick={() => onViewDetails(company)}
            className={`${onToggleApplied ? 'flex-[2]' : 'flex-1'} bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 group`}
          >
            View Details
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        )}
        {onToggleApplied && (
          <button
            type="button"
            onClick={() => onToggleApplied(company)}
            title={isApplied ? 'Applied' : 'Not Applied'}
            className={`group relative flex items-center rounded-lg border-2 transition-all duration-200 overflow-hidden
              ${
                isApplied
                  ? 'bg-green-50 border-green-400 text-green-700 hover:bg-red-50 hover:border-red-400 hover:text-red-600'
                  : 'bg-gray-50 border-gray-300 text-gray-500 hover:bg-green-50 hover:border-green-400 hover:text-green-700'
              }`}
          >
            {/* Toggle pill - always visible */}
            <span className="px-2 py-3 flex items-center flex-shrink-0">
              <span
                className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors flex-shrink-0
                  ${
                    isApplied
                      ? 'bg-green-500 group-hover:bg-red-400'
                      : 'bg-gray-300 group-hover:bg-green-400'
                  }`}
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-white shadow transform transition-transform duration-200
                    ${isApplied ? 'translate-x-4' : 'translate-x-0.5'}`}
                />
              </span>
            </span>
            {/* Label slides in on hover */}
            <span className="text-xs font-semibold whitespace-nowrap max-w-0 overflow-hidden group-hover:max-w-[90px] transition-all duration-300 group-hover:pr-2">
              {isApplied ? 'Applied' : 'Not Applied'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return 'soon';
  if (diffDays < 7) return `${diffDays}d`;
  return `${Math.floor(diffDays / 7)}w`;
};

export default CompanyCard;
