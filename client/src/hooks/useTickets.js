import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useMyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/tickets/my');
      setTickets(res.data.tickets || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  return { tickets, loading, error, refetch: fetchTickets };
}

export function useEventRegistrations(eventId) {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const res = await api.get(`/registrations/event/${eventId}`);
      setRegistrations(res.data.registrations || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load registrations');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => { fetch(); }, [fetch]);

  return { registrations, loading, error, refetch: fetch };
}
