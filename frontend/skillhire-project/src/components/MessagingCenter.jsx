import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Paperclip, Search, User, Clock } from 'lucide-react';
import { recruiterApi } from '../services/recruiterApi';

const MessagingCenter = () => {
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    loadThreads();
    scrollToBottom();
  }, [messages]);

  const loadThreads = async () => {
    try {
      const response = await recruiterApi.getMessagingThreads();
      setThreads(response.data.threads || demoThreads);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load threads:', error);
      setThreads(demoThreads);
      setLoading(false);
    }
  };

  const loadMessages = (thread) => {
    setSelectedThread(thread);
    setMessages(thread.messages || demoMessages);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        text: newMessage,
        sender: 'recruiter',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
      setNewMessage('');
    }
  };

  const demoThreads = [
    {
      id: 1,
      candidate: 'John Doe',
      role: 'Frontend Developer',
      lastMessage: 'Thanks for the feedback on my interview!',
      lastTime: '2min ago',
      unread: 3,
    },
    {
      id: 2,
      candidate: 'Jane Smith',
      role: 'Data Scientist',
      lastMessage: 'When is the next round scheduled?',
      lastTime: '1hr ago',
      unread: 1,
    },
  ];

  const demoMessages = [
    { id: 1, text: 'Hi John, great interview performance!', sender: 'recruiter', time: '10:30 AM' },
    { id: 2, text: 'Thanks for the feedback!', sender: 'candidate', time: '10:32 AM' },
  ];

  if (loading) {
    return <div className="animate-pulse h-96 bg-gray-200 dark:bg-gray-700 rounded-3xl" />;
  }

  return (
    <div className="h-[600px] flex bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Threads List */}
      <div className="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-11 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-2xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {threads.map((thread) => (
            <ThreadItem 
              key={thread.id}
              thread={thread}
              isActive={selectedThread?.id === thread.id}
              onClick={() => loadMessages(thread)}
            />
          ))}
        </div>
      </div>

      {/* Chat Area */}
      {selectedThread ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                <span className="font-bold text-white text-lg">{selectedThread.candidate.charAt(0)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white truncate">{selectedThread.candidate}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedThread.role}</p>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>Active now</span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => (
              <Message 
                key={msg.id}
                message={msg}
                isOwn={msg.sender === 'recruiter'}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="flex items-end space-x-3">
              <div className="flex-1">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  rows={1}
                  className="w-full resize-none p-4 border border-gray-300 dark:border-gray-600 rounded-2xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
              </div>
              <button 
                onClick={sendMessage}
                disabled={!newMessage.trim()}
                className="p-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all flex-shrink-0"
              >
                <Send size={20} className={!newMessage.trim() ? "opacity-50" : ""} />
              </button>
            </div>
            <div className="flex items-center mt-3 space-x-2 text-xs text-gray-500 dark:text-gray-400">
              <Paperclip className="w-4 h-4" />
              <span>Attach resume or notes</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="text-center max-w-md">
            <MessageCircle className="w-20 h-20 text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No conversation selected</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-8">
              Select a candidate from the list on the left to start messaging
            </p>
            <button className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-8 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all">
              + New Message
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const ThreadItem = ({ thread, isActive, onClick }) => (
  <div 
    onClick={onClick}
    className={`p-4 border-r-4 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-gray-700 ${
      isActive 
        ? 'bg-blue-50 border-blue-500 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30' 
        : 'hover:border-gray-200 dark:hover:border-gray-600'
    }`}
  >
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
          <span className="font-bold text-white text-sm">{thread.candidate.charAt(0)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-gray-900 dark:text-white truncate">{thread.candidate}</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 capitalize truncate">{thread.role}</p>
        </div>
      </div>
      <div className="flex flex-col items-end space-y-1">
        <span className="text-xs text-gray-400">{thread.lastTime}</span>
        {thread.unread > 0 && (
          <div className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {thread.unread}
          </div>
        )}
      </div>
    </div>
    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{thread.lastMessage}</p>
  </div>
);

const Message = ({ message, isOwn }) => (
  <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
    <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-md ${
      isOwn
        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white ml-auto'
        : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600'
    }`}>
      <p className="text-sm">{message.text}</p>
      <div className={`mt-2 flex items-center ${isOwn ? 'justify-end' : 'justify-start'}`}>
        <span className={`text-xs opacity-75 ${isOwn ? 'order-1' : ''}`}>
          {message.time}
        </span>
      </div>
    </div>
  </div>
);

export default MessagingCenter;

