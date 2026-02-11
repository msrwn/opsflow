import { useState } from 'react';
import { deleteRequest } from '../api';
import type { Request, Status, Priority } from '../types';
import { useRequests } from '../hooks/useRequests';
import { useInlineUpdate } from '../hooks/useInlineUpdate';
import { exportRequestsToCsv } from '../utils/csvExport';
import EditModal from './EditModal';
import DeleteConfirm from './DeleteConfirm';
import Toast, { type ToastType } from './Toast';
import LoadingSkeleton from './Dashboard/LoadingSkeleton';
import EmptyState from './Dashboard/EmptyState';
import ErrorState from './Dashboard/ErrorState';
import RequestTableRow from './Dashboard/RequestTableRow';

interface DashboardProps {
  onNavigateToIntake?: () => void;
  refreshTrigger?: number;
}

export default function Dashboard({ onNavigateToIntake, refreshTrigger }: DashboardProps) {
  const { requests, loading, error, loadRequests, setRequests } = useRequests(refreshTrigger);
  const [editingRequest, setEditingRequest] = useState<Request | null>(null);
  const [deletingRequest, setDeletingRequest] = useState<Request | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const { savingRows, updateStatus, updatePriority } = useInlineUpdate(
    requests,
    setRequests,
    (errorMessage) => setToast({ message: errorMessage, type: 'error' }),
    () => loadRequests()
  );

  const handleStatusChange = async (id: number, status: Status) => {
    await updateStatus(id, status);
  };

  const handlePriorityChange = async (id: number, priority: Priority) => {
    await updatePriority(id, priority);
  };

  const handleDelete = async () => {
    if (!deletingRequest) return;

    try {
      await deleteRequest(deletingRequest.id);
      setToast({ message: 'Request deleted', type: 'success' });
      setDeletingRequest(null);
      await loadRequests();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete request';
      setToast({ message: errorMessage, type: 'error' });
      setDeletingRequest(null);
    }
  };

  const handleEditSuccess = async () => {
    await loadRequests();
  };

  const handleExportCsv = () => {
    try {
      exportRequestsToCsv(requests);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'No data to export';
      setToast({ message: errorMessage, type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Requests Dashboard</h1>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <LoadingSkeleton />
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadRequests} />;
  }

  if (requests.length === 0) {
    return <EmptyState onNavigateToIntake={onNavigateToIntake} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Requests Dashboard</h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium">{requests.length}</span> of <span className="font-medium">{requests.length}</span>
            </div>
            <button
              onClick={handleExportCsv}
              className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Export CSV
            </button>
            {onNavigateToIntake && (
              <button
                onClick={onNavigateToIntake}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Create Request
              </button>
            )}
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <RequestTableRow
                  key={request.id}
                  request={request}
                  isSaving={savingRows.has(request.id)}
                  onStatusChange={handleStatusChange}
                  onPriorityChange={handlePriorityChange}
                  onEdit={setEditingRequest}
                  onDelete={setDeletingRequest}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingRequest && (
        <EditModal
          request={editingRequest}
          onClose={() => setEditingRequest(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {deletingRequest && (
        <DeleteConfirm
          requestTitle={deletingRequest.title}
          onConfirm={handleDelete}
          onCancel={() => setDeletingRequest(null)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
