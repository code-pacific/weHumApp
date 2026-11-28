import React, { createContext, useCallback, useContext, useState } from 'react';
import { ApiCommunity, createCommunity as createCommunityRequest, getOwnedCommunities, requestToJoin, searchCommunities } from '../services/api';

export type Community = ApiCommunity & { id: string; name: string; members: number; isJoined: boolean };
type AppContextType = {
  communities: Community[];
  loadingCommunities: boolean;
  refreshCommunities: () => Promise<void>;
  search: (query: string) => Promise<void>;
  joinCommunity: (id: string, privateCommunity?: boolean) => Promise<void>;
  createCommunity: (values: { title: string; description: string; type: 'public' | 'private'; location?: string; tags: Array<{ id: string; name: string }>; imageUri?: string }) => Promise<void>;
};
const AppContext = createContext<AppContextType | undefined>(undefined);
const normalize = (data: ApiCommunity[], joined = new Set<string>()): Community[] => data.map(item => ({ ...item, id: item._id, name: item.title, members: item.membersCount ?? 0, isJoined: joined.has(item._id) }));

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loadingCommunities, setLoadingCommunities] = useState(false);
  const refreshCommunities = useCallback(async () => {
    setLoadingCommunities(true);
    try { setCommunities(normalize(await getOwnedCommunities())); }
    finally { setLoadingCommunities(false); }
  }, []);
  const search = useCallback(async (query: string) => {
    if (!query.trim()) { await refreshCommunities(); return; }
    setLoadingCommunities(true);
    try { setCommunities(normalize(await searchCommunities(query))); }
    finally { setLoadingCommunities(false); }
  }, [refreshCommunities]);
  const joinCommunity = useCallback(async (id: string, _isPrivate = false) => {
    await requestToJoin(id);
    setCommunities(prev => prev.map(c => c.id === id ? { ...c, isJoined: true } : c));
  }, []);
  const createCommunity = useCallback(async (values: Parameters<typeof createCommunityRequest>[0]) => {
    await createCommunityRequest(values);
    await refreshCommunities();
  }, [refreshCommunities]);
  return <AppContext.Provider value={{ communities, loadingCommunities, refreshCommunities, search, joinCommunity, createCommunity }}>{children}</AppContext.Provider>;
};
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
