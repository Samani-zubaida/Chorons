import { LogOut, Menu } from "lucide-react";
import Avatar from "./Avatar";

export default function Navbar({ title, user, onMenuOpen, onLogout }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#D4D0C4] bg-[#FCFBF8] px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Open menu"
          className="rounded-md border border-[#D4D0C4] p-2 text-[#334E41] hover:bg-[#DBD8CD]/40 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-[#334E41] sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2.5 sm:flex">
          <Avatar name={user?.name} src={user?.profileImage} size="sm" />
          <div className="text-right">
            <p className="text-sm font-medium leading-tight text-[#2D312E]">
              {user?.name}
            </p>
            <p className="text-xs capitalize text-[#636963]">{user?.role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D0C4] bg-white px-3 py-1.5 text-xs font-medium text-[#334E41] transition-colors hover:bg-[#DBD8CD]/40"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
