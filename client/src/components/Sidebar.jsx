import { useState, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Sidebar({ isOpen, onToggle }) {
  const location = useLocation();
  const { 
    chatHistory, 
    imageHistory, 
    videoHistory,
    deleteChat,
    clearAllChats,
    deleteImage,
    clearAllImages,
    deleteVideo,
    clearAllVideos,
    getChatIds,
    getImageIds,
    getVideoIds
  } = useApp();

  // LocalStorage key for last active chat
  const LAST_CHAT_KEY = 'blackbox_ai_last_chat_id';

  // Handle clicking on a history item
  const handleItemClick = (id) => {
    if (pageType === 'chat') {
      // Save to localStorage
      localStorage.setItem(LAST_CHAT_KEY, id);
      // Dispatch custom event for same-tab updates
      window.dispatchEvent(new CustomEvent('chatSelected', { detail: { chatId: id } }));
    }
  };
  
  const [searchQuery, setSearchQuery] = useState('');

  // Determine current page type
  const pageType = useMemo(() => {
    if (location.pathname === '/') return 'chat';
    if (location.pathname === '/image') return 'image';
    if (location.pathname === '/video') return 'video';
    return 'chat';
  }, [location.pathname]);

  // Get history based on page type
  const history = useMemo(() => {
    switch (pageType) {
      case 'chat':
        return chatHistory;
      case 'image':
        return imageHistory;
      case 'video':
        return videoHistory;
      default:
        return {};
    }
  }, [pageType, chatHistory, imageHistory, videoHistory]);

  const historyIds = useMemo(() => {
    switch (pageType) {
      case 'chat':
        return getChatIds();
      case 'image':
        return getImageIds();
      case 'video':
        return getVideoIds();
      default:
        return [];
    }
  }, [pageType, getChatIds, getImageIds, getVideoIds]);

  const handleDelete = (id, e) => {
    e.stopPropagation();
    switch (pageType) {
      case 'chat':
        deleteChat(id);
        break;
      case 'image':
        deleteImage(id);
        break;
      case 'video':
        deleteVideo(id);
        break;
    }
  };

  const handleClearAll = () => {
    switch (pageType) {
      case 'chat':
        clearAllChats();
        break;
      case 'image':
        clearAllImages();
        break;
      case 'video':
        clearAllVideos();
        break;
    }
  };

  const filteredIds = useMemo(() => {
    if (!searchQuery) return historyIds;
    return historyIds.filter(id => {
      const item = history[id];
      if (!item) return false;
      const searchLower = searchQuery.toLowerCase();
      if (pageType === 'chat') {
        return item.messages?.[0]?.content?.toLowerCase().includes(searchLower);
      }
      return item.prompt?.toLowerCase().includes(searchLower);
    });
  }, [historyIds, history, searchQuery, pageType]);

  const getItemPreview = (item) => {
    if (pageType === 'chat') {
      return item.messages?.[0]?.content?.slice(0, 40) || 'New conversation';
    }
    return item.prompt?.slice(0, 40) || 'No prompt';
  };

  const getItemDate = (item) => {
    return new Date(item.lastUpdated).toLocaleDateString();
  };

  const getItemCount = (item) => {
    if (pageType === 'chat') {
      return `${item.messages?.length || 0} msgs`;
    }
    return '1 item';
  };

  const navItems = [
    { path: '/', label: 'Chat', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    )},
    { path: '/image', label: 'Image', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
      </svg>
    )},
    { path: '/video', label: 'Video', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <polygon points="23 7 16 12 23 17 23 7"></polygon>
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
      </svg>
    )}
  ];

  const pageLabels = {
    chat: 'Chat History',
    image: 'Image History',
    video: 'Video History'
  };

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <div className={`${isOpen ? 'w-72' : 'w-0'} lg:w-72 flex-shrink-0 bg-gray-800 border-r border-gray-700 transition-all duration-300 ease-in-out overflow-hidden flex flex-col fixed lg:relative h-full z-50`}>
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-2 border-b border-gray-700">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* History Header */}
        <div className="flex items-center justify-between p-3 border-b border-gray-700">
          <h3 className="text-white font-medium">{pageLabels[pageType]}</h3>
          <div className="flex items-center gap-1">
            {historyIds.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs text-red-400 hover:text-red-300 px-2 py-1 hover:bg-gray-700 rounded"
                title="Clear all"
              >
                Clear
              </button>
            )}
            <button
              onClick={onToggle}
              className="text-gray-400 hover:text-white p-1 hover:bg-gray-700 rounded lg:hidden"
              title="Close sidebar"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search */}
        {historyIds.length > 0 && (
          <div className="p-2">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history..."
                className="w-full bg-gray-700 text-white pl-9 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}

        {/* History List */}
        <div className="flex-1 overflow-y-auto">
          {filteredIds.length === 0 ? (
            <div className="p-4 text-gray-400 text-center text-sm">
              <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {pageType === 'chat' ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                ) : pageType === 'image' ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                )}
              </svg>
              <p>{searchQuery ? 'No results found' : `No ${pageType} history yet`}</p>
              {!searchQuery && (
                <p className="text-xs mt-1">Your generated content will appear here</p>
              )}
            </div>
          ) : (
            filteredIds.map((id) => {
              const item = history[id];
              return (
                <div
                  key={id}
                  onClick={() => handleItemClick(id)}
                  className="group p-3 mx-2 my-1 rounded-lg cursor-pointer hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    {/* Thumbnail for images/videos */}
                    {pageType !== 'chat' && item.result?.url && (
                      <div className="w-10 h-10 flex-shrink-0 rounded overflow-hidden bg-gray-700">
                        {pageType === 'image' ? (
                          <img src={item.result.url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate text-gray-200">
                        {getItemPreview(item)}
                        {getItemPreview(item).length >= 40 ? '...' : ''}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500">{getItemCount(item)}</span>
                        <span className="text-xs text-gray-600">•</span>
                        <span className="text-xs text-gray-500">{getItemDate(item)}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDelete(id, e)}
                      className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 p-1 hover:bg-gray-600 rounded transition-all"
                      title="Delete"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
