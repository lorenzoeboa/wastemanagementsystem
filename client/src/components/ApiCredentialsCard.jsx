import React, { useState } from 'react';
import { CreditCard, Lock, Key, Eye, EyeOff, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const ApiCredentialsCard = ({ onCredentialsSubmit, isLoading }) => {
  const [showForm, setShowForm] = useState(false);
  const [credentials, setCredentials] = useState({
    googleMapsApiKey: localStorage.getItem('googleMapsApiKey') || '',
    mapboxToken: localStorage.getItem('mapboxToken') || '',
  });
  const [showKeys, setShowKeys] = useState({
    googleMapsApiKey: false,
    mapboxToken: false,
  });
  const [hasCredentials, setHasCredentials] = useState(
    !!localStorage.getItem('googleMapsApiKey') || !!localStorage.getItem('mapboxToken')
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!credentials.googleMapsApiKey && !credentials.mapboxToken) {
      toast.error('Please enter at least one API key');
      return;
    }

    // Save to localStorage
    if (credentials.googleMapsApiKey) {
      localStorage.setItem('googleMapsApiKey', credentials.googleMapsApiKey);
    }
    if (credentials.mapboxToken) {
      localStorage.setItem('mapboxToken', credentials.mapboxToken);
    }

    setHasCredentials(true);
    toast.success('API credentials saved successfully!');
    onCredentialsSubmit(credentials);
    setShowForm(false);
  };

  const handleClear = () => {
    localStorage.removeItem('googleMapsApiKey');
    localStorage.removeItem('mapboxToken');
    setCredentials({
      googleMapsApiKey: '',
      mapboxToken: '',
    });
    setHasCredentials(false);
    toast.success('Credentials cleared');
  };

  const toggleShowKey = (key) => {
    setShowKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="fixed bottom-6 left-6 z-20 max-w-sm">
      {/* Credentials Card */}
      <div
        className={`bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl transform transition-all ${
          showForm ? 'scale-105' : 'scale-100 hover:scale-105'
        }`}
        style={{
          backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          minHeight: '240px',
        }}
      >
        {/* Card Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm opacity-75 font-medium">API CREDENTIALS</p>
            <p className="text-xl font-bold mt-1">Eco Waste Tracking</p>
          </div>
          <CreditCard className="w-8 h-8 opacity-75" />
        </div>

        {/* Status Indicator */}
        {hasCredentials && (
          <div className="flex items-center gap-2 mb-4 bg-green-400 bg-opacity-20 px-3 py-2 rounded-lg">
            <Check className="w-4 h-4" />
            <span className="text-sm font-medium">Credentials Active</span>
          </div>
        )}

        {/* Credential Display */}
        {!showForm && hasCredentials && (
          <div className="space-y-2 mb-4 text-sm">
            {credentials.googleMapsApiKey && (
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span className="opacity-75">Google Maps: Active</span>
              </div>
            )}
            {credentials.mapboxToken && (
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span className="opacity-75">Mapbox: Active</span>
              </div>
            )}
          </div>
        )}

        {/* Button Section */}
        <div className="flex gap-2 mt-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex-1 bg-white bg-opacity-20 hover:bg-opacity-30 text-white py-2 rounded-lg font-medium transition text-sm"
          >
            {showForm ? 'Cancel' : hasCredentials ? 'Update' : 'Add Keys'}
          </button>
          {hasCredentials && (
            <button
              onClick={handleClear}
              className="bg-red-500 bg-opacity-50 hover:bg-opacity-70 text-white py-2 px-4 rounded-lg font-medium transition text-sm"
            >
              Clear
            </button>
          )}
        </div>

        {/* Expanded Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4 pt-6 border-t border-white border-opacity-20">
            {/* Google Maps Key */}
            <div>
              <label className="block text-xs opacity-75 mb-2 font-medium">
                <Key className="w-3 h-3 inline mr-1" />
                Google Maps API Key
              </label>
              <div className="relative">
                <input
                  type={showKeys.googleMapsApiKey ? 'text' : 'password'}
                  name="googleMapsApiKey"
                  value={credentials.googleMapsApiKey}
                  onChange={handleInputChange}
                  placeholder="AIza..."
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg px-3 py-2 text-white placeholder-gray-300 text-sm focus:outline-none focus:border-white focus:bg-opacity-20"
                />
                <button
                  type="button"
                  onClick={() => toggleShowKey('googleMapsApiKey')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-75 hover:opacity-100"
                >
                  {showKeys.googleMapsApiKey ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs opacity-50 mt-1">Get from: console.cloud.google.com</p>
            </div>

            {/* Mapbox Token */}
            <div>
              <label className="block text-xs opacity-75 mb-2 font-medium">
                <Key className="w-3 h-3 inline mr-1" />
                Mapbox Access Token
              </label>
              <div className="relative">
                <input
                  type={showKeys.mapboxToken ? 'text' : 'password'}
                  name="mapboxToken"
                  value={credentials.mapboxToken}
                  onChange={handleInputChange}
                  placeholder="pk.eyJ..."
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg px-3 py-2 text-white placeholder-gray-300 text-sm focus:outline-none focus:border-white focus:bg-opacity-20"
                />
                <button
                  type="button"
                  onClick={() => toggleShowKey('mapboxToken')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-75 hover:opacity-100"
                >
                  {showKeys.mapboxToken ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs opacity-50 mt-1">Get from: account.mapbox.com</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-purple-600 py-2 rounded-lg font-bold text-sm hover:bg-opacity-90 transition disabled:opacity-50"
            >
              {isLoading ? 'Validating...' : 'Save Credentials'}
            </button>
          </form>
        )}
      </div>

      {/* Info Tooltip */}
      <div className="mt-3 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-3 text-white text-xs border border-white border-opacity-20">
        <p className="font-medium mb-1">💡 API Keys Info:</p>
        <ul className="space-y-1 opacity-75">
          <li>• Keys are stored locally in your browser</li>
          <li>• Used for real-time map features</li>
          <li>• Never shared with servers</li>
          <li>• Click "Clear" to remove anytime</li>
        </ul>
      </div>
    </div>
  );
};

export default ApiCredentialsCard;
