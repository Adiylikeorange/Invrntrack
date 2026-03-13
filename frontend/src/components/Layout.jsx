import { Outlet } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import AiChat from './AiChat';
import API from '../api/axios';

export default function Layout() {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    API.get('/notifications/unread-count')
      .then(({ data }) => setUnread(data.count))
      .catch(() => { });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar notifications={unread} />
      <main className="lg:ml-64 min-h-screen">
        <div className="p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
      <AiChat />
    </div>
  );
}
