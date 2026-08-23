import { getStoredDocuments } from './documentService';
import api from './api';

export const searchService = {
  searchDocuments: async (query, filters = {}) => {
    if (!query || query.trim().length === 0) {
      return [];
    }

    // Try backend search endpoint if available
    try {
      const res = await api.get(`/search/?q=${encodeURIComponent(query)}`);
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        // If real backend responds, return
      }
    } catch {
      // fallback
    }

    const docs = getStoredDocuments();
    const qLower = query.toLowerCase().trim();
    const queryTokens = qLower.split(/\s+/).filter(Boolean);

    const results = [];

    docs.forEach((doc) => {
      // Check filters
      if (filters.caseId && doc.case_id !== filters.caseId) return;
      if (filters.documentType && filters.documentType !== 'ALL' && doc.document_type !== filters.documentType) return;
      if (filters.approvalStatus && filters.approvalStatus !== 'ALL' && doc.approval_status !== filters.approvalStatus) return;

      const currentVer = doc.versions.find((v) => v.id === doc.current_version_id) || doc.versions[doc.versions.length - 1];
      const rawText = currentVer?.raw_ocr_text || '';
      const structData = currentVer?.structured_data || {};
      
      const ipcList = structData.ipc_sections ? structData.ipc_sections.join(' ') : '';
      const searchableContent = `
        ${doc.title} 
        ${doc.case_number} 
        ${doc.case_title || ''} 
        ${doc.document_type} 
        ${structData.fir_number || ''} 
        ${structData.police_station || ''} 
        ${structData.complainant || ''} 
        ${structData.accused || ''} 
        ${ipcList} 
        ${structData.summary || ''} 
        ${rawText}
      `.toLowerCase();

      // Check if all tokens match or at least major token matches
      const matchCount = queryTokens.filter((token) => searchableContent.includes(token)).length;
      if (matchCount === 0) return;

      // Generate contextual snippet
      let snippet = '';
      let bestIndex = -1;

      for (const token of queryTokens) {
        const idx = rawText.toLowerCase().indexOf(token);
        if (idx !== -1) {
          bestIndex = idx;
          break;
        }
      }

      if (bestIndex !== -1) {
        const start = Math.max(0, bestIndex - 60);
        const end = Math.min(rawText.length, bestIndex + 140);
        snippet = (start > 0 ? '...' : '') + rawText.slice(start, end).replace(/\n/g, ' ') + (end < rawText.length ? '...' : '');
      } else if (structData.summary) {
        snippet = structData.summary;
      } else {
        snippet = `Document reference matching "${query}" in official case record ${doc.case_number}.`;
      }

      const relevanceScore = Math.min(100, Math.round((matchCount / queryTokens.length) * 80 + (searchableContent.includes(qLower) ? 20 : 0)));

      results.push({
        id: doc.id,
        title: doc.title,
        case_id: doc.case_id,
        case_number: doc.case_number,
        case_title: doc.case_title,
        document_type: doc.document_type,
        current_version_number: doc.current_version_number,
        processing_status: doc.processing_status,
        approval_status: doc.approval_status,
        created_at: doc.created_at,
        snippet,
        relevanceScore,
        metadata: structData,
        file_hash: currentVer?.file_hash,
      });
    });

    // Sort by relevance score descending
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return results;
  },
};
