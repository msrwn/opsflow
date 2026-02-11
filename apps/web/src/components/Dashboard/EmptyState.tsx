interface EmptyStateProps {
  onNavigateToIntake?: () => void;
}

export default function EmptyState({ onNavigateToIntake }: EmptyStateProps) {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Requests Dashboard</h1>
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="mb-4">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No requests yet</h2>
          <p className="text-gray-600 mb-6">Get started by creating your first request.</p>
          {onNavigateToIntake && (
            <button
              onClick={onNavigateToIntake}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
