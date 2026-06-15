import { cn } from "@/lib/utils";

const icons = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  folder: (
    <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H10l2 2h6.5A2.5 2.5 0 0 1 21 10.5v7A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
  ),
  briefcase: (
    <>
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M3 12h18" />
    </>
  ),
  users: (
    <>
      <path d="M16.5 19a4.5 4.5 0 0 0-9 0" />
      <circle cx="12" cy="8" r="3" />
      <path d="M20 18a3.8 3.8 0 0 0-3-3.7" />
      <path d="M4 18a3.8 3.8 0 0 1 3-3.7" />
    </>
  ),
  user: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-4.8" />
      <path d="M7.1 7.7C4.1 9.5 2.5 12 2.5 12s3.5 6 9.5 6c1.6 0 3-.4 4.2-1" />
      <path d="M19.1 14.2c1.5-1.2 2.4-2.2 2.4-2.2s-3.5-6-9.5-6c-.8 0-1.5.1-2.2.3" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
  inbox: (
    <>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z" />
      <path d="M4 13h4l2 3h4l2-3h4" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 15.5z" />
      <path d="M16 12h4" />
      <circle cx="16" cy="12" r="0.75" fill="currentColor" stroke="none" />
    </>
  ),
  camera: (
    <>
      <path d="M4 9.5A2.5 2.5 0 0 1 6.5 7H9l1.5-2h3L15 7h2.5A2.5 2.5 0 0 1 20 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
      <circle cx="12" cy="13" r="3.25" />
    </>
  ),
  shield: (
    <path d="M12 3l7 3v5.5c0 4.4-2.7 8.4-7 10.5-4.3-2.1-7-6.1-7-10.5V6z" />
  ),
  search: <circle cx="11" cy="11" r="6" />,
  bell: (
    <>
      <path d="M8 18h8" />
      <path d="M10 20a2 2 0 0 0 4 0" />
      <path d="M6 10a6 6 0 1 1 12 0c0 2 .6 3.3 1.5 4.5H4.5C5.4 13.3 6 12 6 10z" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V6" />
      <path d="M8.5 9.5L12 6l3.5 3.5" />
      <path d="M5 18.5h14" />
    </>
  ),
  swap: (
    <>
      <path d="M7 7h10l-2.5-2.5" />
      <path d="M17 17H7l2.5 2.5" />
    </>
  ),
  file: (
    <>
      <path d="M8 3.5h6L19 8v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 7 19V5a1.5 1.5 0 0 1 1-1.5z" />
      <path d="M14 3.5V8h5" />
    </>
  ),
  chevronRight: <path d="M10 7l5 5-5 5" />
};

export default function Icon({ name, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("icon", className)}
      aria-hidden="true"
    >
      {icons[name] || icons.grid}
      {name === "search" ? <path d="m16 16 4 4" /> : null}
    </svg>
  );
}
