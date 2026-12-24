import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { healthAPI } from '../api/api';

function DemoBanner() {
  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: () => healthAPI.get().then(res => res.data),
    staleTime: Infinity
  });

  if (!health?.demo) return null;

  return (
    <p className="bg-orange-50 border-b border-orange-100 px-4 py-2 text-center text-sm text-slate-700">
      Live demo with sample data. Try adding a class to see the conflict checks. The timetable resets every hour.
    </p>
  );
}

export default DemoBanner;
