import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { checkApiStatus } from '../services/api';

const AppContext = createContext();

// LocalStorage keys
const STREAM_ENABLED_KEY = 'blackbox_ai_stream_enabled';
const SIDEBAR_OPEN_KEY = 'blackbox_ai_sidebar_open';
const SELECTED_PROVIDER_KEY = 'blackbox_ai_selected_provider';
const CHAT_HISTORY_KEY = 'blackbox_ai_chat_history';
const IMAGE_HISTORY_KEY = 'blackbox_ai_image_history';
const VIDEO_HISTORY_KEY = 'blackbox_ai_video_history';

// Helper to load from localStorage
const loadFromStorage = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

// Helper to save to localStorage
const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export function AppProvider({ children }) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [defaultModel, setDefaultModel] = useState('');
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(() =>
    loadFromStorage(SELECTED_PROVIDER_KEY, 'all')
  );
  const [loading, setLoading] = useState(true);
  const [streamEnabled, setStreamEnabled] = useState(() => 
    loadFromStorage(STREAM_ENABLED_KEY, false)
  );
  const [sidebarOpen, setSidebarOpen] = useState(() => 
    loadFromStorage(SIDEBAR_OPEN_KEY, true)
  );
  const [chatHistory, setChatHistory] = useState(() => 
    loadFromStorage(CHAT_HISTORY_KEY, {})
  );
  const [imageHistory, setImageHistory] = useState(() => 
    loadFromStorage(IMAGE_HISTORY_KEY, {})
  );
  const [videoHistory, setVideoHistory] = useState(() => 
    loadFromStorage(VIDEO_HISTORY_KEY, {})
  );

  useEffect(() => {
    checkStatus();
  }, []);

  // Persist stream toggle
  useEffect(() => {
    saveToStorage(STREAM_ENABLED_KEY, streamEnabled);
  }, [streamEnabled]);

  // Persist sidebar state
  useEffect(() => {
    saveToStorage(SIDEBAR_OPEN_KEY, sidebarOpen);
  }, [sidebarOpen]);

  // Persist selected provider
  useEffect(() => {
    saveToStorage(SELECTED_PROVIDER_KEY, selectedProvider);
  }, [selectedProvider]);

  // Persist chat history
  useEffect(() => {
    saveToStorage(CHAT_HISTORY_KEY, chatHistory);
  }, [chatHistory]);

  // Persist image history
  useEffect(() => {
    saveToStorage(IMAGE_HISTORY_KEY, imageHistory);
  }, [imageHistory]);

  // Persist video history
  useEffect(() => {
    saveToStorage(VIDEO_HISTORY_KEY, videoHistory);
  }, [videoHistory]);

  const checkStatus = async () => {
    try {
      const status = await checkApiStatus();
      setIsConfigured(status.configured);
      setDefaultModel(status.defaultModel || 'blackboxai/z-ai/glm-5');
      const availableProviders = status.providers || [];
      setProviders(availableProviders);

      const hasSelectedProvider =
        selectedProvider === 'all' ||
        availableProviders.some((provider) => provider.id === selectedProvider);
      if (!hasSelectedProvider) {
        setSelectedProvider(status.defaultProvider || 'all');
      }
    } catch (error) {
      console.error('Status check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle stream setting
  const toggleStream = useCallback(() => {
    setStreamEnabled(prev => !prev);
  }, []);

  // Toggle sidebar
  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  const updateSelectedProvider = useCallback((providerId) => {
    setSelectedProvider(providerId || 'all');
  }, []);

  // ==================== CHAT HISTORY ====================
  
  const saveChatMessages = useCallback((chatId, messages) => {
    setChatHistory(prev => ({
      ...prev,
      [chatId]: {
        messages,
        lastUpdated: Date.now()
      }
    }));
  }, []);

  const getChatMessages = useCallback((chatId) => {
    return chatHistory[chatId]?.messages || [];
  }, [chatHistory]);

  const deleteChat = useCallback((chatId) => {
    setChatHistory(prev => {
      const newHistory = { ...prev };
      delete newHistory[chatId];
      return newHistory;
    });
  }, []);

  const clearAllChats = useCallback(() => {
    setChatHistory({});
  }, []);

  const getChatIds = useCallback(() => {
    return Object.keys(chatHistory).sort((a, b) => 
      (chatHistory[b]?.lastUpdated || 0) - (chatHistory[a]?.lastUpdated || 0)
    );
  }, [chatHistory]);

  // ==================== IMAGE HISTORY ====================
  
  const saveImage = useCallback((imageId, prompt, result, model) => {
    setImageHistory(prev => ({
      ...prev,
      [imageId]: {
        prompt,
        result,
        model,
        lastUpdated: Date.now()
      }
    }));
  }, []);

  const getImage = useCallback((imageId) => {
    return imageHistory[imageId];
  }, [imageHistory]);

  const deleteImage = useCallback((imageId) => {
    setImageHistory(prev => {
      const newHistory = { ...prev };
      delete newHistory[imageId];
      return newHistory;
    });
  }, []);

  const clearAllImages = useCallback(() => {
    setImageHistory({});
  }, []);

  const getImageIds = useCallback(() => {
    return Object.keys(imageHistory).sort((a, b) => 
      (imageHistory[b]?.lastUpdated || 0) - (imageHistory[a]?.lastUpdated || 0)
    );
  }, [imageHistory]);

  // ==================== VIDEO HISTORY ====================
  
  const saveVideo = useCallback((videoId, prompt, result, model) => {
    setVideoHistory(prev => ({
      ...prev,
      [videoId]: {
        prompt,
        result,
        model,
        lastUpdated: Date.now()
      }
    }));
  }, []);

  const getVideo = useCallback((videoId) => {
    return videoHistory[videoId];
  }, [videoHistory]);

  const deleteVideo = useCallback((videoId) => {
    setVideoHistory(prev => {
      const newHistory = { ...prev };
      delete newHistory[videoId];
      return newHistory;
    });
  }, []);

  const clearAllVideos = useCallback(() => {
    setVideoHistory({});
  }, []);

  const getVideoIds = useCallback(() => {
    return Object.keys(videoHistory).sort((a, b) => 
      (videoHistory[b]?.lastUpdated || 0) - (videoHistory[a]?.lastUpdated || 0)
    );
  }, [videoHistory]);

  const value = {
    isConfigured,
    setIsConfigured,
    defaultModel,
    setDefaultModel,
    providers,
    selectedProvider,
    setSelectedProvider: updateSelectedProvider,
    loading,
    refreshStatus: checkStatus,
    streamEnabled,
    toggleStream,
    sidebarOpen,
    toggleSidebar,
    setSidebarOpen,
    // Chat history
    chatHistory,
    saveChatMessages,
    getChatMessages,
    deleteChat,
    clearAllChats,
    getChatIds,
    // Image history
    imageHistory,
    saveImage,
    getImage,
    deleteImage,
    clearAllImages,
    getImageIds,
    // Video history
    videoHistory,
    saveVideo,
    getVideo,
    deleteVideo,
    clearAllVideos,
    getVideoIds
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
