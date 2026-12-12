import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import Avatar from "./Avatar";

export default function Sidebar({
  navItems,
  roleLabel,
  user,
  onLogout,
  isOpen,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const content = (
    <div className="flex h-full flex-col bg-[#334E41] text-[#F4F2EC]">
      <div className="flex h-16 items-center justify-between border-b border-[#3B5B40] px-5">
        <div>
          <p className="text-base font-semibold tracking-tight text-white">
            Chorons
          </p>
          <p className="text-xs text-[#DBD8CD]/80">{roleLabel}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-md p-1.5 text-[#DBD8CD] hover:bg-[#3B5B40] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#588158] text-white"
                    : "text-[#DBD8CD] hover:bg-[#3B5B40] hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#3B5B40] p-4">
        <div className="mb-3 flex items-center gap-3 rounded-md bg-[#3B5B40]/60 px-3 py-2.5">
          <Avatar name={user?.name} src={user?.profileImage} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.name || "User"}
            </p>
            <p className="truncate text-xs text-[#DBD8CD]/80">
              {user?.email || ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-md px-3.5 py-2 text-sm font-medium text-[#DBD8CD] transition-colors hover:bg-[#3B5B40] hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {content}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#334E41]/40" onClick={onClose} />
          <aside className="relative z-10 w-72 max-w-[82vw]">{content}</aside>
        </div>
      )}
    </>
  );
}
