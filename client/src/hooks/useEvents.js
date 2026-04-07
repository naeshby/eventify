import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useEvents(params = {}) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/events', { params });
      setEvents(res.data.events || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  return { events, loading, error, refetch: fetchEvents };
}

export function useEvent(id) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/events/${id}`)
      .then(res => setEvent(res.data.event))
      .catch(err => setError(err.response?.data?.error || 'Failed to load event'))
      .finally(() => setLoading(false));
  }, [id]);

  return { event, loading, error };
}

export function useOrgEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrgEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/events', { params: { limit: 100 } });
      setEvents(res.data.events || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrgEvents(); }, [fetchOrgEvents]);

  return { events, loading, refetch: fetchOrgEvents };
}
