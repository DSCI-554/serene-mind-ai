"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBrain } from "@fortawesome/free-solid-svg-icons";

export default function Header() {
  return (
    <header className="h-20 border-b border-[#e0e4ec] bg-[#f7f8fc] flex items-center justify-between px-8">
      <div className="flex items-center gap-3">
        <FontAwesomeIcon icon={faBrain} className="text-[#6366f1] w-9 h-9" />
        <h1 className="text-2xl font-bold text-[#1e293b]">SereneMind AI</h1>
      </div>

      <div className="flex items-center gap-4">
        <button className="w-11 h-11 rounded-full bg-[#f7f8fc] border border-transparent hover:bg-[#eef2ff] transition" />
        <button className="w-11 h-11 rounded-full bg-[#f7f8fc] border border-transparent hover:bg-[#eef2ff] transition" />
        <button className="w-11 h-11 rounded-full bg-[#f7f8fc] border border-transparent hover:bg-[#eef2ff] transition" />
      </div>
    </header>
  );
}
