import { useState, useEffect } from 'react';
import { api, NotionPage } from '@/utils/api';

export default function Dashboard() {
  const [pages, setPages] = useState<NotionPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Load data on mount
  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = async () => {
    setLoading(true);
    try {
      const data = await api.getPages();
      setPages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api.sync();
      await loadPages(); // Refresh data after sync
    } catch (err) {
      alert("Sync failed. Check backend console.");
    } finally {
      setSyncing(false);
    }
  };

  const handleStatusChange = async (notionId: string, newStatus: string) => {
    // Optimistic UI update (update UI immediately for speed)
    const originalPages = [...pages];
    setPages(pages.map(p => p.notion_id === notionId ? { ...p, internal_status: newStatus as any } : p));

    try {
      await api.updatePage(notionId, { internal_status: newStatus as any });
    } catch (err) {
      // Revert on error
      setPages(originalPages);
      alert("Failed to update status");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Notion Integration Demo</h1>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {syncing ? 'Syncing...' : 'Sync from Notion'}
          </button>
        </div>

        {/* Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
          <table className="w-full text-left">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-4 text-sm font-semibold text-gray-600">Page Title</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Original Notion Data</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Internal Status (Backend)</th>
                <th className="p-4 text-sm font-semibold text-gray-600">Last Synced</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pages.map((page) => (
                <tr key={page.notion_id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">{page.title}</td>

                  {/* Displaying raw notion data cleanly */}
                  <td className="p-4 text-sm text-gray-500">
                    <div className="space-y-1">
                      {/* FIX: Removed .properties to match backend structure */}
                      {page.notion_data?.["Due Date"]?.date?.start && (
                        <span className="block text-xs bg-gray-100 px-2 py-1 rounded w-fit border border-gray-200">
                          📅 {page.notion_data["Due Date"].date.start}
                        </span>
                      )}
                      {/* FIX: Removed .properties */}
                      {page.notion_data?.["Status"]?.select?.name && (
                        <span className="block text-xs text-gray-400">
                          Notion: {page.notion_data["Status"].select.name}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="p-4">
                    <select
                      value={page.internal_status}
                      onChange={(e) => handleStatusChange(page.notion_id, e.target.value)}
                      className={`text-sm border rounded px-2 py-1 font-medium cursor-pointer outline-none focus:ring-2 focus:ring-offset-1
                        ${page.internal_status === 'NEW' ? 'text-blue-600 bg-blue-50 border-blue-200 focus:ring-blue-200' : ''}
                        ${page.internal_status === 'REVIEW' ? 'text-amber-600 bg-amber-50 border-amber-200 focus:ring-amber-200' : ''}
                        ${page.internal_status === 'APPROVED' ? 'text-green-600 bg-green-50 border-green-200 focus:ring-green-200' : ''}
                        ${page.internal_status === 'REJECTED' ? 'text-red-600 bg-red-50 border-red-200 focus:ring-red-200' : ''}
                      `}
                    >
                      <option value="NEW">New</option>
                      <option value="REVIEW">In Review</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </td>

                  <td className="p-4 text-xs text-gray-400">
                    {new Date(page.last_synced).toLocaleTimeString()}
                  </td>
                </tr>
              ))}

              {pages.length === 0 && !loading && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500">
                    No data found. Click "Sync from Notion" to start.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}