import React, { useState, useEffect } from 'react';
import { Calendar, Video, Mic, Clock, Users, CheckCircle, XCircle, Download, Share2, Plus, Award, Mail, Star } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

const InterviewManagementPanel = () => {
  const [interviews, setInterviews] = useState([]);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [interviewModal, setInterviewModal] = useState(false);

  const events = [
    {
      id: '1',
      title: 'Technical Interview - John Doe',
      start: '2024-01-20T10:00:00',
      end: '2024-01-20T11:00:00',
      extendedProps: {
        type: 'technical',
        candidate: 'John Doe',
        status: 'scheduled',
        score: 85,
      }
    },
    {
      id: '2',
      title: 'Behavioral - Jane Smith',
      start: '2024-01-22T14:00:00',
      end: '2024-01-22T15:00:00',
      extendedProps: {
        type: 'behavioral',
        candidate: 'Jane Smith',
        status: 'completed',
        score: 92,
      }
    },
  ];

  const handleEventClick = (info) => {
    setSelectedInterview(info.event.extendedProps);
    setInterviewModal(true);
  };

  const handleEventDrop = (info) => {
    console.log('Event dropped:', info.event);
  };

  const upcomingInterviews = events.filter(e => new Date(e.start) > new Date()).slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Interview Management</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Schedule, track, and review interviews</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:shadow-md transition-all text-sm font-medium text-gray-700 dark:text-gray-300">
            Import Calendar
          </button>
          <button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center space-x-2">
            <Plus size={20} />
            <span>Schedule Interview</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Calendar */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
              <Calendar className="w-6 h-6 mr-3 text-blue-600" />
              Interview Calendar
            </h3>
          </div>
          <div className="p-6">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              events={events}
              eventClick={handleEventClick}
              editable={true}
              droppable={true}
              selectable={true}
              selectMirror={true}
              dayMaxEvents={true}
              height="600px"
              eventContent={renderEventContent}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              eventBackgroundColor="#3B82F6"
              eventBorderColor="#1D4ED8"
              eventTextColor="white"
            />
          </div>
        </div>

        {/* Upcoming & Stats */}
        <div className="space-y-6">
          {/* Upcoming Interviews */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
              <Clock className="w-6 h-6 mr-3 text-orange-500" />
              Upcoming (Next 7 days)
            </h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {upcomingInterviews.map((interview) => (
                <UpcomingInterview key={interview.id} interview={interview} />
              ))}
              {upcomingInterviews.length === 0 && (
                <div className="text-center py-12">
                  <Video className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">No upcoming interviews</p>
                  <p className="text-sm text-gray-400">Your calendar is clear</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl text-white text-center shadow-2xl">
              <div className="text-3xl font-bold mb-1">15</div>
              <div className="text-blue-100 text-sm font-medium">Scheduled</div>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-2xl text-white text-center shadow-2xl">
              <div className="text-3xl font-bold mb-1">89%</div>
              <div className="text-emerald-100 text-sm font-medium">Avg Score</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interview Modal */}
      {interviewModal && selectedInterview && (
        <InterviewModal 
          interview={selectedInterview} 
          onClose={() => setInterviewModal(false)} 
        />
      )}
    </div>
  );
};

const renderEventContent = (eventInfo) => {
  return (
    <div className="p-2">
      <div className="font-semibold text-xs text-white truncate">{eventInfo.event.title}</div>
      <div className="text-xs opacity-90">{eventInfo.timeText}</div>
    </div>
  );
};

const UpcomingInterview = ({ interview }) => (
  <div className="group bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all cursor-pointer">
    <div className="flex items-start space-x-3">
      <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-1 ${
        interview.extendedProps.status === 'completed' 
          ? 'bg-green-500' 
          : interview.extendedProps.status === 'scheduled'
            ? 'bg-blue-500' 
            : 'bg-orange-500'
      }`} />
      <div className="flex-1">
        <div className="font-semibold text-gray-900 dark:text-white text-sm capitalize">
          {interview.extendedProps.candidate} - {interview.extendedProps.type}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Score: {interview.extendedProps.score || 'Pending'} | {interview.extendedProps.status}
        </div>
      </div>
      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <Users className="w-4 h-4 text-gray-400" />
        <span className="text-xs text-gray-500">2pax</span>
      </div>
    </div>
  </div>
);

const InterviewModal = ({ interview, onClose }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
      <div className="sticky top-0 bg-white dark:bg-gray-800 z-10 p-6 border-b border-gray-200 dark:border-gray-700 rounded-t-3xl">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            Interview Details
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">
            <XCircle className="w-6 h-6 text-gray-500" />
          </button>
        </div>
      </div>
      <div className="p-8 space-y-8">
        {/* Video Player Placeholder */}
        <div className="aspect-video bg-gradient-to-br from-gray-900 to-black rounded-2xl flex items-center justify-center shadow-2xl">
          <div className="text-center text-white/70">
            <Video className="w-24 h-24 mx-auto mb-4 opacity-50" />
            <p className="text-xl font-medium">Interview Recording</p>
            <p className="text-sm mt-1">Click to play full recording</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <StatBox icon={CheckCircle} label="Status" value={interview?.status || 'Completed'} color="green" />
          <StatBox icon={Users} label="Attendees" value="2" color="blue" />
          <StatBox icon={Clock} label="Duration" value="45 min" color="purple" />
          <StatBox icon={Award} label="Score" value={`${interview?.score || 0}%`} color="emerald" />
        </div>

        {/* Notes & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Interview Notes</h4>
            <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">Excellent technical knowledge of React and state management. Strong problem-solving skills demonstrated. Would recommend advancing to next round.</p>
          </div>
          <div>
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h4>
            <div className="grid grid-cols-2 gap-3">
              <ActionButton icon={Mail} label="Send Feedback" />
              <ActionButton icon={Download} label="Download Report" />
              <ActionButton icon={Share2} label="Share Profile" />
              <ActionButton icon={Star} label="Shortlist" isActive={true} />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const StatBox = ({ icon: Icon, label, value, color }) => (
  <div className={`p-4 rounded-xl border border-${color}-200 dark:border-${color}-800 bg-${color}-50 dark:bg-${color}-900/30 shadow-sm`}>
    <div className="flex items-center mb-2">
      <div className={`p-2 rounded-lg bg-${color}-200 dark:bg-${color}-800 mr-3`}>
        <Icon className={`w-5 h-5 text-${color}-600 dark:text-${color}-400`} />
      </div>
      <span className="font-bold text-lg">{value}</span>
    </div>
    <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">{label}</p>
  </div>
);

const ActionButton = ({ icon: Icon, label, isActive }) => (
  <button className={`flex items-center space-x-2 p-4 rounded-xl transition-all font-medium hover:shadow-md ${
    isActive 
      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 shadow-md border-2 border-yellow-200 dark:border-yellow-800' 
      : 'bg-gray-50 text-gray-700 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
  }`}>
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
);

export default InterviewManagementPanel;

