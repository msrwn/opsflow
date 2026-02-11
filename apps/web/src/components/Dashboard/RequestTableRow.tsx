import type { Request, Status, Priority } from '../../types';
import { getSlaHighlight } from '../../utils/slaHighlight';
import { formatDate } from '../../utils/csvExport';

interface RequestTableRowProps {
  request: Request;
  isSaving: boolean;
  onStatusChange: (id: number, status: Status) => void;
  onPriorityChange: (id: number, priority: Priority) => void;
  onEdit: (request: Request) => void;
  onDelete: (request: Request) => void;
}

export default function RequestTableRow({
  request,
  isSaving,
  onStatusChange,
  onPriorityChange,
  onEdit,
  onDelete,
}: RequestTableRowProps) {
  const sla = getSlaHighlight(request);

  return (
    <tr
      key={request.id}
      className={`hover:bg-gray-50 ${sla?.rowClass ?? ''} ${isSaving ? 'opacity-60' : ''}`}
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">{request.title}</div>
        {sla && (
          <span className={`mt-1 inline-block text-xs font-medium rounded-full px-2 py-0.5 ${sla.badgeClass}`}>
            {sla.label}
          </span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">{request.type}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <select
          value={request.priority}
          onChange={(e) => onPriorityChange(request.id, e.target.value as Priority)}
          disabled={isSaving}
          className={`text-xs font-medium rounded-full px-2 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 ${
            request.priority === 'Low' ? 'bg-gray-100 text-gray-800' :
            request.priority === 'Medium' ? 'bg-blue-100 text-blue-800' :
            request.priority === 'High' ? 'bg-orange-100 text-orange-800' :
            'bg-red-100 text-red-800'
          } ${isSaving ? 'cursor-wait' : ''}`}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
        {isSaving && <span className="ml-2 text-xs text-gray-500">Saving...</span>}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <select
          value={request.status}
          onChange={(e) => onStatusChange(request.id, e.target.value as Status)}
          disabled={isSaving}
          className={`text-xs font-medium rounded-full px-2 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 ${
            request.status === 'Open' ? 'bg-blue-100 text-blue-800' :
            request.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
            request.status === 'Blocked' ? 'bg-red-100 text-red-800' :
            'bg-green-100 text-green-800'
          } ${isSaving ? 'cursor-wait' : ''}`}
        >
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Blocked">Blocked</option>
          <option value="Done">Done</option>
        </select>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">{request.requestedBy}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-500">{formatDate(request.createdAt)}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(request)}
            disabled={isSaving}
            className="text-blue-600 hover:text-blue-800 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            title="Edit"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(request)}
            disabled={isSaving}
            className="text-red-600 hover:text-red-800 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            title="Delete"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}
