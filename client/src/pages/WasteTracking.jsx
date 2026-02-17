import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import WasteTrackingMap from '../components/WasteTrackingMap';

const WasteTracking = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="w-full h-screen overflow-hidden">
      <WasteTrackingMap />
    </div>
  );
};

export default WasteTracking;
