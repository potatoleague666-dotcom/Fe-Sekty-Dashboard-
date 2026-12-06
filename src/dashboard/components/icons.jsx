export function Icon({ children, size = 19, sw = 1.6, style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {children}
    </svg>
  );
}

const car = (
  <>
    <path d="M4 16v-5l2-5h12l2 5v5M4 16h16M4 16v2h3v-2m10 0v2h3v-2" />
    <circle cx="8" cy="13" r=".8" />
    <circle cx="16" cy="13" r=".8" />
  </>
);
const star = <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />;
const complaint = (
  <>
    <path d="M4 4h16v12H10l-4 4v-4H4z" />
    <path d="M12 7v4M12 13v.5" />
  </>
);

// Sidebar icons
export const NAV_ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17 14c2.5 0 4.5 2 4.5 5" />
    </>
  ),
  riders: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-4 3-6 7-6s7 2 7 6" />
    </>
  ),
  drivers: car,
  requests: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M9 12h6M9 16h6" />
    </>
  ),
  complaints: complaint,
  emergency: (
    <>
      <path d="M12 3v9M12 16v.5" />
      <path d="M10 3h4l7 16H3z" />
    </>
  ),
  rides: car,
  routes: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.5 6H15a3 3 0 010 6H9a3 3 0 000 6h6.5" />
    </>
  ),
  reports: <path d="M4 3v18h17M9 17v-6M13 17V7M17 17v-4" />,
  notifications: <path d="M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4" />,
  reviews: star,
  admin: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  audit: (
    <>
      <path d="M6 3h12v18H6z" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
  logout: <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />,
};

// Icons used inside notification rows
export const NOTE_ICONS = {
  drivers: car,
  complaints: complaint,
  emergency: (
    <>
      <path d="M12 3v9M12 16v.5" />
      <path d="M10 3h4l7 16H3z" />
    </>
  ),
  rides: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  reviews: star,
  routes: (
    <>
      <path d="M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
};

export function SidebarArt() {
  return (
    <svg
      className="il"
      viewBox="0 0 320 220"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Location marker and winding route */}
      <path d="M160 12c-23 0-41 18-41 41 0 31 41 70 41 70s41-39 41-70c0-23-18-41-41-41Z" />
      <circle cx="160" cy="53" r="12" />
      <path d="M160 125c-4 12-17 17-29 25-13 9-16 20-8 29 8 10 28 12 38 23 8 9 5 18-5 26" strokeDasharray="3 6" />
      {/* City skyline running along the bottom edge */}
      <path d="M8 214v-31h15v31M28 214v-48h20v48M53 214v-26h15v26M73 214v-73h24v73M102 214v-38h17v38M124 214v-57h23v57M152 214v-35h16v35M174 214v-27h18v27M198 214v-43h18v43M222 214v-63h25v63M253 214v-36h17v36M276 214v-50h22v50M304 214v-27h10v27" />
      <path d="M147 214v-45h9v-11h8v-11h8v-15h9v15h8v11h8v11h9v45" />
      <path d="M8 214h306" />
    </svg>
  );
}
