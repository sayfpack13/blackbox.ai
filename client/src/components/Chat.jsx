import { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { sendChatMessage } from '../services/api';
import { models } from '../data/models';

export default function Chat() {
  const { isConfigured, defaultModel } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(defaultModel);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('all');
  const messagesEndRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    setSelectedModel(defaultModel);
  }, [defaultModel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus search input when modal opens
  useEffect(() => {
    if (showModelSelector && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showModelSelector]);

  // Get unique providers
  const providers = useMemo(() => {
    const uniqueProviders = [...new Set(models.chat.models.map(m => m.provider))];
    return ['all', ...uniqueProviders.sort()];
  }, []);

  // Filter models based on search and provider
  const filteredModels = useMemo(() => {
    return models.chat.models.filter(model => {
      const matchesSearch = modelSearch === '' || 
        model.name.toLowerCase().includes(modelSearch.toLowerCase()) ||
        model.provider.toLowerCase().includes(modelSearch.toLowerCase()) ||
        model.id.toLowerCase().includes(modelSearch.toLowerCase());
      
      const matchesProvider = selectedProvider === 'all' || model.provider === selectedProvider;
      
      return matchesSearch && matchesProvider;
    });
  }, [modelSearch, selectedProvider]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await sendChatMessage(
        [...messages, userMessage],
        selectedModel,
        { temperature: 0.7, maxTokens: 2048 }
      );

      if (response.choices && response.choices[0]) {
        const assistantMessage = {
          role: 'assistant',
          content: response.choices[0].message.content
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else if (response.error) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Error: ${response.error}`,
          isError: true
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${error.message}`,
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleModelSelect = (modelId) => {
    setSelectedModel(modelId);
    setShowModelSelector(false);
    setModelSearch('');
    setSelectedProvider('all');
  };

  const handleCloseModelSelector = () => {
    setShowModelSelector(false);
    setModelSearch('');
    setSelectedProvider('all');
  };

  const selectedModelInfo = models.chat.models.find(m => m.id === selectedModel);

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div>
          <h2 className="text-xl font-semibold text-white">Chat</h2>
          <p className="text-sm text-gray-400">
            Model: {selectedModelInfo?.name || 'Select a model'}
          </p>
        </div>
        <button
          onClick={() => setShowModelSelector(!showModelSelector)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Change Model
        </button>
      </div>

      {/* Model Selector Dropdown */}
      {showModelSelector && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50" onClick={(e) => {
          if (e.target === e.currentTarget) handleCloseModelSelector();
        }}>
          <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-hidden mx-4 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Select Model</h3>
              <button
                onClick={handleCloseModelSelector}
                className="text-gray-400 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>
            
            {/* Search Input */}
            <div className="mb-4">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  placeholder="Search models by name, provider, or ID..."
                  className="w-full bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {modelSearch && (
                  <button
                    onClick={() => setModelSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
            
            {/* Provider Filter */}
            <div className="mb-4 flex flex-wrap gap-2">
              {providers.slice(0, 8).map((provider) => (
                <button
                  key={provider}
                  onClick={() => setSelectedProvider(provider)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedProvider === provider
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {provider === 'all' ? 'All' : provider}
                </button>
              ))}
              {providers.length > 8 && (
                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-700 text-gray-300 border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">More...</option>
                  {providers.slice(8).map((provider) => (
                    <option key={provider} value={provider}>{provider}</option>
                  ))}
                </select>
              )}
            </div>
            
            {/* Results count */}
            <p className="text-sm text-gray-400 mb-3">
              {filteredModels.length} model{filteredModels.length !== 1 ? 's' : ''} found
            </p>
            
            {/* Model List */}
            <div className="flex-1 overflow-y-auto grid gap-2 min-h-0">
              {filteredModels.length > 0 ? (
                filteredModels.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => handleModelSelect(model.id)}
                    className={`p-3 rounded-lg text-left transition-colors ${
                      selectedModel === model.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{model.name}</span>
                      <div className="flex items-center gap-2">
                        {model.free && (
                          <span className="text-xs px-2 py-0.5 bg-green-600 rounded">Free</span>
                        )}
                        <span className="text-xs px-2 py-0.5 bg-gray-600 rounded">{model.provider}</span>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400 truncate block mt-1">{model.id}</span>
                  </button>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p>No models found matching "{modelSearch}"</p>
                  <button
                    onClick={() => { setModelSearch(''); setSelectedProvider('all'); }}
                    className="mt-2 text-blue-400 hover:text-blue-300"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!isConfigured && (
          <div className="text-center py-8">
            <p className="text-yellow-400 mb-2">API not configured</p>
            <p className="text-gray-500">Please ask admin to configure the API key</p>
          </div>
        )}
        
        {messages.length === 0 && isConfigured && (
          <div className="text-center py-8">
            <p className="text-gray-400">Start a conversation</p>
            <p className="text-sm text-gray-500 mt-2">
              Type your message below and press Enter to send
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : message.isError
                  ? 'bg-red-900/50 text-red-200'
                  : 'bg-gray-700 text-gray-200'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-700 text-gray-400 p-3 rounded-lg">
              <span className="animate-pulse">Thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={!isConfigured || loading}
            className="flex-1 bg-gray-800 text-white p-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            rows="1"
          />
          <button
            onClick={handleSend}
            disabled={!isConfigured || loading || !input.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-blue-600"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
