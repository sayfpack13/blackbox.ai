import { createContext, useContext, useState, useEffect } from 'react';
import { checkApiStatus } from '../services/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [defaultModel, setDefaultModel] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      const status = await checkApiStatus();
      setIsConfigured(status.configured);
      setDefaultModel(status.defaultModel || 'blackboxai/z-ai/glm-5');
    } catch (error) {
      console.error('Status check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    isConfigured,
    setIsConfigured,
    defaultModel,
    setDefaultModel,
    loading,
    refreshStatus: checkStatus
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
