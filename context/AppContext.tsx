import React, { createContext, useState, useContext } from 'react';

interface Community {
  id: string;
  name: string;
  members: number;
  isJoined: boolean;
}

interface AppContextType {
  communities: Community[];
  joinCommunity: (id: string) => void;
  createCommunity: (name: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [communities, setCommunities] = useState<Community[]>([
    { id: '1', name: 'AMU Global Alumni Circle', members: 1000, isJoined: false },
    { id: '2', name: 'Travellers Hub', members: 593, isJoined: true },
    { id: '3', name: 'Readers\' Paradise', members: 433, isJoined: false },
    { id: '4', name: 'Foodlovers', members: 789, isJoined: false },
  ]);

  const joinCommunity = (id: string) => {
    setCommunities(prev => 
      prev.map(c => c.id === id ? { ...c, isJoined: !c.isJoined, members: c.isJoined ? c.members - 1 : c.members + 1 } : c)
    );
  };

  const createCommunity = (name: string) => {
    const newCommunity = {
      id: Math.random().toString(),
      name,
      members: 1,
      isJoined: true,
    };
    setCommunities(prev => [newCommunity, ...prev]);
  };

  return (
    <AppContext.Provider value={{ communities, joinCommunity, createCommunity }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};