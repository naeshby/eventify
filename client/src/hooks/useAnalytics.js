import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useAnalytics() {
  const [overview, setOverview] = useState(null);
  const [daily, setDaily] = useState([]);
  const [eventStats, setEventStats] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, dayRes, evRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/analytics/daily'),
        api.get('/analytics/events'),
      ]);
      setOverview(ovRes.data);
      setDaily(dayRes.data.daily || []);
      setEventStats(evRes.data.events || []);
    } catch (err) {
      console.error('Analytics fetch failed:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { overview, daily, eventStats, loading, refetch: fetch };
}
