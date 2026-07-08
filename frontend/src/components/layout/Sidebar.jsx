import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  Layers,
  Users2,
  GraduationCap,
  CalendarCheck,
  ClipboardList,
  Wallet,
  UserCog,
  UserCircle,
  X,
} from "lucide-react";
import { ROLES } from "../../utils/constants";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: [ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT] },
  { to: "/departments", label: "Departments", icon: Building2, roles: [ROLES.ADMIN] },
  { to: "/courses", label: "Courses", icon: BookOpen, roles: [ROLES.ADMIN] },
  { to: "/subjects", label: "Subjects", icon: Layers, roles: [ROLES.ADMIN, ROLES.FACULTY] },
  { to: "/faculty", label: "Faculty", icon: Users2, roles: [ROLES.ADMIN] },
  { to: "/students", label: "Students", icon: GraduationCap, roles: [ROLES.ADMIN, ROLES.FACULTY] },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck, roles: [ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT] },
  { to: "/marks", label: "Marks", icon: ClipboardList, roles: [ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT] },
  { to: "/fees", label: "Fees", icon: Wallet, roles: [ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT] },
  { to: "/users", label: "Users", icon: UserCog, roles: [ROLES.ADMIN] },
  { to: "/profile", label: "Profile", icon: UserCircle, roles: [ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT] },
];

const Sidebar = ({ role, isOpen, onClose }) => {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white
          transition-transform duration-200 lg:static lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-slate-200 px-5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
              <GraduationCap className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-sm font-semibold text-slate-800 leading-tight">
              College MS
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {visibleItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-brand-50 text-brand-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                    }`
                  }
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-400">College Management System v1.0</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
