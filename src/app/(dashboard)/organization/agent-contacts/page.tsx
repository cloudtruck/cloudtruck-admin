'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { useAgentContacts } from '@/hooks/useAgentContacts';
import { AgentContactModal } from '@/components/organization/AgentContactModal';
import type { AgentContact } from '@/types';

export default function AgentContactsPage() {
  const { contacts, loading, createContact, updateContact, deleteContact } = useAgentContacts();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AgentContact | null>(null);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (contact: AgentContact) => {
    setEditing(contact);
    setModalOpen(true);
  };

  const handleSave = (data: { state: string; phone: string }) =>
    editing ? updateContact(editing._id, data) : createContact(data);

  const handleDelete = (contact: AgentContact) => {
    if (window.confirm(`Delete the agent contact for ${contact.state}?`)) deleteContact(contact._id);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agent Contacts"
        description="Phone number customers call from the app, based on the booking's pickup state. States without an entry fall back to the organization phone."
        actions={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Add State
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-10">
              <Phone className="h-10 w-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No agent contacts yet. Add one for each state.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>State</TableHead>
                  <TableHead>Agent phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact) => (
                  <TableRow key={contact._id}>
                    <TableCell className="font-medium">{contact.state}</TableCell>
                    <TableCell>{contact.phone}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={contact.isActive}
                          onCheckedChange={(checked) => updateContact(contact._id, { isActive: checked })}
                        />
                        <Badge variant={contact.isActive ? 'default' : 'secondary'}>
                          {contact.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(contact)} aria-label="Edit">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(contact)} aria-label="Delete">
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {modalOpen && (
        <AgentContactModal
          open
          contact={editing}
          takenStates={contacts.map((c) => c.state.toLowerCase())}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
