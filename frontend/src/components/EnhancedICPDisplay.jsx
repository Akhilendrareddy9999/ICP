import { motion } from 'framer-motion';
import { useState } from 'react';

const EnhancedICPDisplay = ({ icpData, loading }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mb-6"></div>
        <p className="text-gray-600 text-lg mb-4">Generating your Ideal Customer Profile...</p>
        <div className="mt-4 w-full max-w-md bg-gray-200 rounded-full h-4">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full animate-pulse" style={{ width: '75%' }}></div>
        </div>
      </div>
    );
  }

  if (!icpData) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 text-center px-4">
        <div className="bg-indigo-100 rounded-full p-5 mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-3">Your ICP Awaits</h3>
        <p className="text-gray-600 max-w-md mb-6">
          Upload your lead data and click "Generate ICP" to discover insights about your ideal customers.
        </p>
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 max-w-md w-full">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            Tip: Sample Data Format
          </h4>
          <p className="text-sm text-gray-700">
            Your CSV/JSON should include: Company Name, Industry, Employee Count, Revenue, Headquarters, Website URL
          </p>
        </div>
      </div>
    );
  }

  // Helper function to safely access nested properties
  const safeGet = (obj, path, defaultValue = '') => {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : defaultValue;
    }, obj);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Ideal Customer Profile</h2>
        <button 
          onClick={() => window.location.reload()} 
          className="text-sm bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Generate New ICP
        </button>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex flex-wrap gap-2 md:gap-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-3 md:px-4 text-sm font-medium border-b-2 rounded-t-lg transition-colors ${
              activeTab === 'overview'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('details')}
            className={`py-3 px-3 md:px-4 text-sm font-medium border-b-2 rounded-t-lg transition-colors ${
              activeTab === 'details'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            Detailed Insights
          </button>
          <button
            onClick={() => setActiveTab('outreach')}
            className={`py-3 px-3 md:px-4 text-sm font-medium border-b-2 rounded-t-lg transition-colors ${
              activeTab === 'outreach'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            Outreach Strategy
          </button>
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`py-3 px-3 md:px-4 text-sm font-medium border-b-2 rounded-t-lg transition-colors ${
              activeTab === 'recommendations'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            Recommendations
          </button>
        </nav>
      </div>
      
      {/* Tab Content - Scrollable area */}
      <div className="flex-1 overflow-y-auto pr-2 -mr-2">
        {activeTab === 'overview' && (
          <div className="space-y-6 pb-4">
            {/* Persona Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg"
            >
              <div className="flex items-start">
                <div className="bg-white bg-opacity-20 p-2 rounded-lg mr-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Persona Summary</h3>
                  <p className="opacity-90">{icpData.persona_summary || 'No summary available'}</p>
                </div>
              </div>
            </motion.div>
            
            {/* Key Insights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200 shadow-sm"
              >
                <h3 className="font-semibold text-blue-800 mb-4 flex items-center text-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                  </svg>
                  Target Industries
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(icpData.target_industries) ? icpData.target_industries : []).map((industry, index) => (
                    <span key={index} className="bg-white bg-opacity-80 text-blue-800 text-sm px-3 py-1.5 rounded-full shadow-sm">
                      {typeof industry === 'string' ? industry : industry.industry || 'Unknown Industry'}
                    </span>
                  ))}
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 border border-green-200 shadow-sm"
              >
                <h3 className="font-semibold text-green-800 mb-4 flex items-center text-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  Company Size
                </h3>
                <p className="text-gray-700 bg-white bg-opacity-80 p-3 rounded-lg shadow-sm">
                  {icpData.company_size_range || 'Not specified'}
                </p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-5 border border-amber-200 shadow-sm"
              >
                <h3 className="font-semibold text-amber-800 mb-4 flex items-center text-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
                  </svg>
                  Revenue Range
                </h3>
                <p className="text-gray-700 bg-white bg-opacity-80 p-3 rounded-lg shadow-sm">
                  {icpData.revenue_range || 'Not specified'}
                </p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200 shadow-sm"
              >
                <h3 className="font-semibold text-purple-800 mb-4 flex items-center text-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                  Key Roles
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(icpData.key_roles) ? icpData.key_roles : []).map((role, index) => (
                    <span key={index} className="bg-white bg-opacity-80 text-purple-800 text-sm px-3 py-1.5 rounded-full shadow-sm">
                      {typeof role === 'string' ? role : role.role || 'Unknown Role'}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        )}
        
        {activeTab === 'details' && (
          <div className="space-y-6 pb-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <h3 className="font-semibold text-gray-800 mb-4 text-lg flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Detailed Insights
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div className="bg-red-50 rounded-xl p-5 border border-red-100">
                  <h4 className="font-semibold text-red-800 mb-4 text-md flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Pain Points
                  </h4>
                  <ul className="space-y-3">
                    {(Array.isArray(icpData.pain_points) ? icpData.pain_points : []).slice(0, 5).map((point, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-red-500 mr-2 mt-0.5">•</span>
                        <span className="text-gray-700 text-sm">{typeof point === 'string' ? point : point.point || 'Unknown pain point'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                  <h4 className="font-semibold text-green-800 mb-4 text-md flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Goals & Objectives
                  </h4>
                  <ul className="space-y-3">
                    {(Array.isArray(icpData.goals_objectives) ? icpData.goals_objectives : []).slice(0, 5).map((goal, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-green-500 mr-2 mt-0.5">✓</span>
                        <span className="text-gray-700 text-sm">{typeof goal === 'string' ? goal : goal.goal || 'Unknown goal'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                  <h4 className="font-semibold text-blue-800 mb-4 text-md flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    Buying Signals
                  </h4>
                  <ul className="space-y-3">
                    {(Array.isArray(icpData.buying_signals) ? icpData.buying_signals : []).slice(0, 5).map((signal, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-blue-500 mr-2 mt-0.5">→</span>
                        <span className="text-gray-700 text-sm">{typeof signal === 'string' ? signal : signal.signal || 'Unknown buying signal'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-purple-50 rounded-xl p-5 border border-purple-100">
                  <h4 className="font-semibold text-purple-800 mb-4 text-md flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                    </svg>
                    Content Themes
                  </h4>
                  <ul className="space-y-3">
                    {(Array.isArray(icpData.content_themes) ? icpData.content_themes : []).slice(0, 5).map((theme, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-purple-500 mr-2 mt-0.5">★</span>
                        <span className="text-gray-700 text-sm">{typeof theme === 'string' ? theme : theme.theme || 'Unknown theme'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        
        {activeTab === 'outreach' && (
          <div className="space-y-6 pb-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <h3 className="font-semibold text-gray-800 mb-4 text-lg flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-teal-600" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
                Outreach Strategy
              </h3>
              
              <div className="mt-4 space-y-5">
                <div className="border-l-4 border-teal-500 pl-4 py-1">
                  <h4 className="font-semibold text-gray-800 flex items-center">
                    <span className="bg-teal-100 text-teal-800 rounded-full w-6 h-6 flex items-center justify-center text-xs mr-2">1</span>
                    Personalization Approach
                  </h4>
                  <p className="text-gray-600 mt-2 ml-8">
                    {safeGet(icpData, 'outreach_strategy.step_1', 'No personalization approach specified')}
                  </p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4 py-1">
                  <h4 className="font-semibold text-gray-800 flex items-center">
                    <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-xs mr-2">2</span>
                    Value Proposition Framing
                  </h4>
                  <p className="text-gray-600 mt-2 ml-8">
                    {safeGet(icpData, 'outreach_strategy.step_2', 'No value proposition framing specified')}
                  </p>
                </div>
                
                <div className="border-l-4 border-purple-500 pl-4 py-1">
                  <h4 className="font-semibold text-gray-800 flex items-center">
                    <span className="bg-purple-100 text-purple-800 rounded-full w-6 h-6 flex items-center justify-center text-xs mr-2">3</span>
                    Follow-up Sequence
                  </h4>
                  <p className="text-gray-600 mt-2 ml-8">
                    {safeGet(icpData, 'outreach_strategy.step_3', 'No follow-up sequence specified')}
                  </p>
                </div>
              </div>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
              >
                <h3 className="font-semibold text-gray-800 mb-4 text-lg">Communication Channels</h3>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(icpData.communication_channels) ? icpData.communication_channels : []).map((channel, index) => (
                    <span key={index} className="bg-indigo-100 text-indigo-800 text-sm px-3 py-1.5 rounded-full">
                      {typeof channel === 'string' ? channel : channel.channel || 'Unknown Channel'}
                    </span>
                  ))}
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
              >
                <h3 className="font-semibold text-gray-800 mb-4 text-lg">Objection Handling</h3>
                <div className="space-y-3">
                  {(Array.isArray(icpData.objection_handling) ? icpData.objection_handling : []).slice(0, 3).map((objection, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <h4 className="font-medium text-red-700 text-sm">Objection: {typeof objection === 'string' ? objection : objection.objection || 'Unknown objection'}</h4>
                      <p className="text-gray-600 mt-1 text-sm">
                        Response: {typeof objection === 'string' ? objection : objection.response || 'No response provided'}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        )}
        
        {activeTab === 'recommendations' && (
          <div className="space-y-6 pb-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <h3 className="font-semibold text-gray-800 mb-4 text-lg flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-teal-600" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                </svg>
                Recommended Companies
              </h3>
              
              {icpData.recommended_companies && Array.isArray(icpData.recommended_companies) && icpData.recommended_companies.length > 0 ? (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {icpData.recommended_companies.map((company, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{company.name || 'Unknown Company'}</div>
                            {company.website && (
                              <div className="text-sm text-gray-500">
                                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">
                                  Visit
                                </a>
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{company.industry || 'Unknown Industry'}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {company.employee_count ? `${company.employee_count} employees` : 'Unknown Size'}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {company.revenue ? `$${company.revenue}` : 'Unknown Revenue'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="bg-gray-100 rounded-full p-4 inline-block mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Yet</h4>
                  <p className="text-gray-500 max-w-md mx-auto mb-4">
                    Integration with company data APIs would enable recommendations of similar companies based on your ICP.
                  </p>
                  <button 
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-md"
                    onClick={() => alert('In a full implementation, this would connect to company data APIs like Clearbit or Crunchbase.')}
                  >
                    Connect Data API
                  </button>
                </div>
              )}
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl p-6 text-white shadow-lg"
            >
              <h3 className="text-lg font-semibold mb-3">Next Steps</h3>
              <ul className="space-y-2 mb-4">
                <li className="flex items-start">
                  <span className="mr-2">1.</span>
                  <span>Refine your ICP by uploading more lead data</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">2.</span>
                  <span>Connect to company data APIs for real recommendations</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">3.</span>
                  <span>Export your ICP for sharing with your team</span>
                </li>
              </ul>
              <button className="bg-white text-teal-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors shadow-md">
                Export ICP Report
              </button>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedICPDisplay;