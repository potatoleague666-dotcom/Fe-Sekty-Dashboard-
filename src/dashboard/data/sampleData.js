// Sample data. Replace with API calls when you connect a backend.

export const roleApplications = [
  { id: "APP-1041", n: "Tarek Sayed", e: "tarek.sayed@shorouk.edu.eg", p: "0102 345 6789", u: "Shorouk Academy", role: "Driver", submitted: "03 Dec 2026", status: "Pending", access: "Not granted", license: "77102", vehicle: "Hyundai Elantra 2022", plate: "ABC 4581", seats: 4 },
];

export const riders = [
  { n: "Ahmed Mohamed", e: "ahmed@mail.com", studentId: "STU-1001", p: "0100 123 4567", location: "Nasr City, Cairo", u: "Cairo University", id: "Verified", r: 42, j: "12 Oct 2026", s: "Active" },
  { n: "Sara Hassan", e: "sara@mail.com", studentId: "STU-1002", p: "0111 222 3344", location: "Heliopolis, Cairo", u: "Ain Shams", id: "Verified", r: 28, j: "03 Nov 2026", s: "Active" },
  { n: "Omar Khaled", e: "omar@mail.com", studentId: "STU-1003", p: "0122 555 7788", location: "New Cairo", u: "AUC", id: "Pending", r: 7, j: "19 Nov 2026", s: "Banned" },
  { n: "Mona Ali", e: "mona@mail.com", studentId: "STU-1004", p: "0155 909 1010", location: "Maadi, Cairo", u: "Helwan University", id: "Verified", r: 65, j: "01 Sep 2026", s: "Active" },
];

export const drivers = [
  { n: "Mahmoud Samir", studentId: "DRV-2001", u: "Cairo University", j: "12 Oct 2026", l: "48213", e: "mahmoud@fesekty.com", p: "010 000 0001", location: "Nasr City, Cairo", v: "Toyota Corolla 2019", pl: "ABC 1234", seats: 4, d: "Complete", rt: 4.8, r: 312, s: "Online" },
  { n: "Youssef Adel", studentId: "DRV-2002", u: "Ain Shams", j: "03 Nov 2026", l: "51977", e: "youssef@fesekty.com", p: "010 000 0002", location: "Heliopolis, Cairo", v: "Hyundai Elantra 2021", pl: "DEF 5678", seats: 4, d: "Complete", rt: 4.6, r: 204, s: "Online" },
  { n: "Karim Nabil", studentId: "DRV-2003", u: "Cairo University", j: "19 Nov 2026", l: "39004", e: "karim@fesekty.com", p: "010 000 0003", location: "Downtown Cairo", v: "Kia Cerato 2018", pl: "GHI 9012", seats: 4, d: "Complete", rt: 4.9, r: 421, s: "Offline" },
  { n: "Hany Fathy", studentId: "DRV-2004", u: "Helwan University", j: "01 Sep 2026", l: "60218", e: "hany@fesekty.com", p: "010 000 0004", location: "Giza", v: "Nissan Sunny 2020", pl: "JKL 3456", seats: 4, d: "Complete", rt: 4.2, r: 88, s: "Banned" },
];

export const requests = [
  { id: "#4591", requesterRole: "Rider", n: "Ahmed Mohamed", e: "ahmed@mail.com", r: "Nasr City → Downtown", d: "Unassigned", t: "5 min ago", s: "Pending" },
  { id: "#4590", requesterRole: "Rider", n: "Sara Hassan", e: "sara@mail.com", r: "Giza → Dokki", d: "Mahmoud Samir", t: "12 min ago", s: "Accepted" },
  { id: "#4589", requesterRole: "Driver", n: "Omar Khaled", e: "omar@mail.com", r: "Cairo University → Downtown", d: "Unassigned", t: "25 min ago", s: "Rejected" },
  { id: "#4588", requesterRole: "Rider", n: "Mona Ali", e: "mona@mail.com", r: "Nasr City → New Cairo", d: "Youssef Adel", t: "40 min ago", s: "Accepted" },
];

export const complaints = [
  { id: "#C-212", n: "Sara Hassan", role: "Rider", a: "Hany Fathy", sub: "Driver arrived late", p: "High", s: "Open" },
  { id: "#C-211", n: "Omar Khaled", role: "Rider", a: "Karim Nabil", sub: "Wrong route taken", p: "Medium", s: "In Review" },
  { id: "#C-210", n: "Mahmoud Samir", role: "Driver", a: "Mona Ali", sub: "Rider cancelled at pickup", p: "Low", s: "Open" },
  { id: "#C-209", n: "Ahmed Mohamed", role: "Rider", a: "Youssef Adel", sub: "Car was not clean", p: "Low", s: "Resolved" },
];

export const rides = [
  { id: "#4587", n: "Sara Hassan", d: "Mahmoud Samir", r: "Cairo University → Downtown", t: "Today 10:42", s: "Completed" },
  { id: "#4586", n: "Ahmed Mohamed", d: "Youssef Adel", r: "Nasr City → Downtown", t: "Today 10:20", s: "In Progress" },
  { id: "#4585", n: "Mona Ali", d: "Karim Nabil", r: "Nasr City → New Cairo", t: "Yesterday", s: "Completed" },
  { id: "#4584", n: "Omar Khaled", d: "Hany Fathy", r: "Giza → Dokki", t: "Yesterday", s: "Cancelled" },
];

export const routes = [
  { n: "Cairo University → Downtown", km: "12.4 km", r: 124, d: 18, s: "Active" },
  { n: "Nasr City → New Cairo", km: "16.8 km", r: 98, d: 14, s: "Active" },
  { n: "Giza → Dokki", km: "5.2 km", r: 87, d: 11, s: "Active" },
  { n: "Maadi → Tahrir", km: "11 km", r: 64, d: 9, s: "Active" },
  { n: "Heliopolis → Downtown", km: "9.5 km", r: 52, d: 7, s: "Active" },
  { n: "6th October → Giza", km: "28 km", r: 0, d: 0, s: "Inactive" },
];

export const notifications = [
  { t: "drivers", i: "drivers", h: "New driver application", m: "Tarek Sayed applied to join as a driver", w: "2 min ago", read: false },
  { t: "complaints", i: "complaints", h: "New complaint received", m: "Sara Hassan filed a complaint against Hany Fathy", w: "12 min ago", read: false },
  { t: "rides", i: "rides", h: "Ride cancelled", m: "Ride #4584 was cancelled by the rider", w: "1 hour ago", read: true },
  { t: "reviews", i: "reviews", h: "New review", m: "Mona Ali left a 5-star review for Karim Nabil", w: "3 hours ago", read: true },
  { t: "rides", i: "routes", h: "New route added", m: "Cairo University Route was added by Nour Ibrahim", w: "Yesterday", read: true },
  { t: "drivers", i: "ban", h: "Driver banned", m: "Hany Fathy was banned by Layla Samy", w: "Yesterday", read: true },
];

export const reviews = [
  { n: "Sara Hassan", targetRole: "Driver", st: 5, c: "Very polite driver and a smooth ride.", d: "Mahmoud Samir", w: "Today" },
  { n: "Ahmed Mohamed", targetRole: "Driver", st: 4, c: "On time, car was clean.", d: "Youssef Adel", w: "Yesterday" },
  { n: "Omar Khaled", targetRole: "Driver", st: 2, c: "Driver arrived late.", d: "Hany Fathy", w: "2 days ago" },
  { n: "Mona Ali", targetRole: "Driver", st: 5, c: "Great trip, friendly driver.", d: "Karim Nabil", w: "3 days ago" },
  { n: "Mahmoud Samir", targetRole: "Rider", st: 5, c: "Respectful rider and punctual pickup.", d: "Sara Hassan", w: "4 days ago" },
  { n: "Youssef Adel", targetRole: "Rider", st: 4, c: "Good communication during the trip.", d: "Ahmed Mohamed", w: "5 days ago" },
];

export const admins = [
  { n: "Nour Ibrahim", e: "nour@fesekty.com", role: "Admin", s: "Active" },
  { n: "Layla Samy", e: "layla@fesekty.com", role: "Admin", s: "Active" },
  { n: "Hana Mostafa", e: "hana@fesekty.com", role: "Admin", s: "Active" },
  { n: "Adam Fawzy", e: "adam@fesekty.com", role: "Admin", s: "Inactive" },
  { n: "Ziad Ramy", e: "ziad@fesekty.com", role: "Admin", s: "Inactive" },
];

export const audit = [
  { w: "Today 10:42", n: "Nour Ibrahim", a: "Approved driver", t: "Tarek Sayed", ip: "197.55.12.4", k: "approvals", c: "" },
  { w: "Today 09:15", n: "Layla Samy", a: "Banned rider", t: "Omar Khaled", ip: "197.55.12.9", k: "changes", c: "r" },
  { w: "Today 08:50", n: "Hana Mostafa", a: "Logged in", t: "—", ip: "197.55.12.7", k: "logins", c: "o" },
  { w: "Yesterday 18:03", n: "Nour Ibrahim", a: "Edited route", t: "Giza → Dokki", ip: "197.55.12.4", k: "changes", c: "o" },
  { w: "Yesterday 11:30", n: "Adam Fawzy", a: "Resolved complaint", t: "#C-209", ip: "197.55.13.1", k: "changes", c: "" },
];

export const topDrivers = [
  { n: "Karim Nabil", studentId: "DRV-2003", u: "Cairo University", j: "19 Nov 2026", l: "39004", r: 421, rt: 4.9 },
  { n: "Mahmoud Samir", studentId: "DRV-2001", u: "Cairo University", j: "12 Oct 2026", l: "48213", r: 312, rt: 4.8 },
  { n: "Youssef Adel", studentId: "DRV-2002", u: "Ain Shams", j: "03 Nov 2026", l: "51977", r: 204, rt: 4.6 },
];
