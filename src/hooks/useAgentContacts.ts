import { useState, useEffect, useCallback } from 'react';
import { logger } from '@/lib/logger';
import { agentContactApi } from '@/lib/api';
import { toast } from 'sonner';
import type { AgentContact, ApiErrorResponse } from '@/types';

const errorMessage = (error: unknown, fallback: string) =>
  (error as ApiErrorResponse).response?.data?.message || fallback;

export function useAgentContacts() {
  const [contacts, setContacts] = useState<AgentContact[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await agentContactApi.list();
      if (response.data.success) setContacts(response.data.data || []);
    } catch (error: unknown) {
      toast.error(errorMessage(error, 'Failed to fetch agent contacts'));
      logger.error('Error fetching agent contacts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Runs the call, toasts success/failure, refreshes the list; returns whether it worked
  const run = async (call: () => Promise<unknown>, success: string, failure: string) => {
    try {
      await call();
      toast.success(success);
      await fetchContacts();
      return true;
    } catch (error: unknown) {
      toast.error(errorMessage(error, failure));
      return false;
    }
  };

  const createContact = (data: { state: string; phone: string }) =>
    run(() => agentContactApi.create(data), 'Agent contact added', 'Failed to add agent contact');

  const updateContact = (id: string, data: Partial<Pick<AgentContact, 'state' | 'phone' | 'isActive'>>) =>
    run(() => agentContactApi.update(id, data), 'Agent contact updated', 'Failed to update agent contact');

  const deleteContact = (id: string) =>
    run(() => agentContactApi.delete(id), 'Agent contact deleted', 'Failed to delete agent contact');

  return { contacts, loading, createContact, updateContact, deleteContact };
}
