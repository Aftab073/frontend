const API_BASE_URL = 'http://localhost:8000/api';

export interface NotionPage {
  notion_id: string;
  title: string;
  notion_data: any; // Raw JSON from Notion
  internal_status: 'NEW' | 'REVIEW' | 'APPROVED' | 'REJECTED';
  internal_notes: string;
  last_synced: string;
}

export const api = {
  // 1. Trigger Sync (Ingest from Notion -> DB)
  sync: async () => {
    const res = await fetch(`${API_BASE_URL}/sync/`, { method: 'POST' });
    if (!res.ok) throw new Error('Sync failed');
    return res.json();
  },

  // 2. Fetch all pages (Read from DB)
  getPages: async (): Promise<NotionPage[]> => {
    const res = await fetch(`${API_BASE_URL}/pages/`);
    if (!res.ok) throw new Error('Failed to fetch pages');
    return res.json();
  },

  // 3. Update Status (Write to DB)
  updatePage: async (notionId: string, data: Partial<NotionPage>) => {
    const res = await fetch(`${API_BASE_URL}/pages/${notionId}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Update failed');
    return res.json();
  },
};