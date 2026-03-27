import { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateVideo, getModels } from '../services/api';

// Generate unique video ID
const generateVideoId = () => `vid_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export default function VideoGenerator() {
  const { isConfigured, saveVideo, selectedProvider: globalProvider } = useApp();
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [availableModels, setAvailableModels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);
  const [error, setError] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [duration, setDuration] = useState(5);
  const [fps, setFps] = useState(24);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  const [configuredProviderFilter, setConfiguredProviderFilter] = useState('all');
  const [actualProviderFilter, setActualProviderFilter] = useState('all');
  const searchInputRef = useRef(null);

  // Focus search input when modal opens
  useEffect(() => {
    if (showModelSelector && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showModelSelector]);

  useEffect(() => {
    setConfiguredProviderFilter(globalProvider || 'all');
  }, [globalProvider]);

  useEffect(() => {
    if (globalProvider === 'all') return;
    const selected = availableModels.find((model) => model.id === selectedModel);
    if ((selected?.configuredProvider || selected?.provider) === globalProvider) return;

    const fallback = availableModels.find(
      (model) => (model.configuredProvider || model.provider) === globalProvider
    );
    if (fallback) {
      setSelectedModel(fallback.id);
    }
  }, [globalProvider, availableModels, selectedModel]);

  useEffect(() => {
    const loadVideoModels = async () => {
      try {
        const result = await getModels({ category: 'video', provider: 'all' });
        const nextModels = result.models || [];
        setAvailableModels(nextModels);

        if (!nextModels.some((model) => model.id === selectedModel)) {
          setSelectedModel(nextModels[0]?.id || '');
        }
      } catch (err) {
        console.error('Failed to load video models:', err);
      }
    };

    loadVideoModels();
  }, []);

  // Get unique providers
  const providers = useMemo(() => {
    const uniqueProviders = [...new Set(availableModels.map((m) => m.configuredProvider || m.provider))];
    return ['all', ...uniqueProviders.sort()];
  }, [availableModels]);

  const actualProviders = useMemo(() => {
    const uniqueProviders = [...new Set(availableModels.map((m) => m.modelProvider || 'unknown'))];
    return ['all', ...uniqueProviders.sort()];
  }, [availableModels]);

  // Filter models based on search and provider
  const filteredModels = useMemo(() => {
    return availableModels.filter((model) => {
      const matchesSearch = modelSearch === '' || 
        model.name.toLowerCase().includes(modelSearch.toLowerCase()) ||
        model.provider.toLowerCase().includes(modelSearch.toLowerCase()) ||
        (model.modelProvider || '').toLowerCase().includes(modelSearch.toLowerCase()) ||
        model.id.toLowerCase().includes(modelSearch.toLowerCase());
      
      const matchesConfiguredProvider =
        configuredProviderFilter === 'all' ||
        (model.configuredProvider || model.provider) === configuredProviderFilter;
      const matchesActualProvider =
        actualProviderFilter === 'all' ||
        (model.modelProvider || 'unknown') === actualProviderFilter;
      
      return matchesSearch && matchesConfiguredProvider && matchesActualProvider;
    });
  }, [availableModels, modelSearch, configuredProviderFilter, actualProviderFilter]);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError('');
    setGeneratedVideo(null);

    const selectedModelInfo = availableModels.find((m) => m.id === selectedModel);
    const effectiveProvider =
      globalProvider !== 'all'
        ? globalProvider
        : selectedModelInfo?.configuredProvider || selectedModelInfo?.provider;

    try {
      const response = await generateVideo(prompt, selectedModel, {
        provider: effectiveProvider,
        duration,
        fps
      });

      if (response.data || response.video || response.url) {
        const videoData = {
          url: response.data?.[0]?.url || response.video || response.url,
          id: response.id
        };
        setGeneratedVideo(videoData);
        
        // Save to history
        const videoId = generateVideoId();
        saveVideo(videoId, prompt, videoData, selectedModel);
      } else if (response.error) {
        setError(response.error);
      } else {
        setError('Unexpected response format');
      }
    } catch (err) {
      setError(err.message || 'Failed to generate video');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedVideo?.url) {
      const link = document.createElement('a');
      link.href = generatedVideo.url;
      link.download = `ai-video-${Date.now()}.mp4`;
      link.click();
    }
  };

  const handleModelSelect = (modelId) => {
    setSelectedModel(modelId);
    setShowModelSelector(false);
    setModelSearch('');
    setConfiguredProviderFilter(globalProvider || 'all');
    setActualProviderFilter('all');
  };

  const handleCloseModelSelector = () => {
    setShowModelSelector(false);
    setModelSearch('');
    setConfiguredProviderFilter(globalProvider || 'all');
    setActualProviderFilter('all');
  };

  const selectedModelInfo = availableModels.find((m) => m.id === selectedModel);

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex justify-between items-start">
        <div>
          <h2 className="text-xl font-semibold text-white">Video Generation</h2>
          <p className="text-sm text-gray-400">
            Model: {selectedModelInfo?.name || 'Select a model'}
          </p>
        </div>
        <button
          onClick={() => setShowModelSelector(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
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
              <h3 className="text-lg font-semibold text-white">Select Video Model</h3>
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
                  className="w-full bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              {providers.map((provider) => (
                <button
                  key={provider}
                  onClick={() => setConfiguredProviderFilter(provider)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    configuredProviderFilter === provider
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {provider === 'all' ? 'All Gateways' : provider}
                </button>
              ))}
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {actualProviders.map((provider) => (
                <button
                  key={provider}
                  onClick={() => setActualProviderFilter(provider)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    actualProviderFilter === provider
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {provider === 'all' ? 'All Vendors' : provider}
                </button>
              ))}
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
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{model.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 bg-gray-600 rounded">{model.configuredProvider || model.provider}</span>
                        <span className="text-xs px-2 py-0.5 bg-cyan-700 rounded">{model.modelProvider || 'unknown'}</span>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400 truncate block mt-1">{model.id}</span>
                  </button>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p>No models found matching "{modelSearch}"</p>
                  <button
                    onClick={() => {
                      setModelSearch('');
                      setConfiguredProviderFilter('all');
                      setActualProviderFilter('all');
                    }}
                    className="mt-2 text-indigo-400 hover:text-indigo-300"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Prompt */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to generate..."
              disabled={!isConfigured}
              className="w-full bg-gray-800 text-white p-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
            />
          </div>

          {/* Advanced Options */}
          <div>
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-indigo-400 hover:text-indigo-300 text-sm"
            >
              {showAdvanced ? 'Hide' : 'Show'} Advanced Options
            </button>
            
            {showAdvanced && (
              <div className="mt-3 space-y-3 p-3 bg-gray-800 rounded-lg">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-400 mb-1">
                      Duration (seconds)
                    </label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      min="1"
                      max="60"
                      className="w-full bg-gray-700 text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-400 mb-1">
                      FPS
                    </label>
                    <input
                      type="number"
                      value={fps}
                      onChange={(e) => setFps(Number(e.target.value))}
                      min="12"
                      max="60"
                      className="w-full bg-gray-700 text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-900/50 text-red-200 rounded-lg">
              {error}
            </div>
          )}

          {/* Generated Video */}
          {generatedVideo && (
            <div className="space-y-3">
              <div className="relative rounded-lg overflow-hidden bg-gray-800">
                <video
                  src={generatedVideo.url}
                  controls
                  className="w-full h-auto"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              {generatedVideo.id && (
                <p className="text-sm text-gray-400">
                  <span className="font-medium">Video ID:</span> {generatedVideo.id}
                </p>
              )}
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                Download Video
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-400">Generating video...</p>
              <p className="text-sm text-gray-500 mt-2">This may take a while</p>
            </div>
          )}

          {/* Not Configured */}
          {!isConfigured && (
            <div className="text-center py-8">
              <p className="text-yellow-400 mb-2">API not configured</p>
              <p className="text-gray-500">Please ask admin to configure the API key</p>
            </div>
          )}
        </div>
      </div>

      {/* Generate Button */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleGenerate}
          disabled={!isConfigured || loading || !prompt.trim()}
          className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-indigo-600 font-medium"
        >
          {loading ? 'Generating...' : 'Generate Video'}
        </button>
      </div>
    </div>
  );
}
