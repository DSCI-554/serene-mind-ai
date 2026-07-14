"use client";

import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout({ children, showSidebar = true }: { children: React.ReactNode; showSidebar?: boolean }) {
  return (
    <div className="flex h-screen overflow-hidden">
      {showSidebar && <Sidebar />}
      <div className="flex-1 flex flex-col overflow-hidden">
        {showSidebar && <Header />}
        <main className="flex-1 overflow-y-auto bg-[#f7f8fc]">
          {children}
        </main>
      </div>
    </div>
  );
}
