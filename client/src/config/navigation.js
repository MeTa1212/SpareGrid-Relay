import {
  LayoutDashboard,
  Factory,
  TriangleAlert,
  Boxes,
  MapPin,
  History,
  PackageCheck,
  Truck,
  ClipboardList,
  ChartColumn,
  Warehouse,
  Settings2,
} from "lucide-react";

const roles = {
  factory: "Factory",
  supplier: "Supplier",
  hub: "Hub operator",
  admin: "Admin",
};
const nav = {
  factory: [
    "Overview",
    "Machines",
    "Emergencies",
    "Inventory",
    "Hub map",
    "History",
  ],
  hub: ["Overview", "Collections", "Inventory", "History"],
  supplier: [
    "Overview",
    "Products",
    "Inventory",
    "Replenishment",
    "Orders",
    "Analytics",
  ],
  admin: [
    "Overview",
    "Network",
    "Emergencies",
    "Inventory",
    "Hub map",
    "Recommendations",
    "Analytics",
    "History",
  ],
};
const icons = [
  LayoutDashboard,
  Factory,
  TriangleAlert,
  Boxes,
  MapPin,
  History,
  PackageCheck,
  Boxes,
  Truck,
  ClipboardList,
  ChartColumn,
  Warehouse,
  Settings2,
];
const pages = [
  "Overview",
  "Machines",
  "Emergencies",
  "Inventory",
  "Hub map",
  "History",
  "Collections",
  "Products",
  "Replenishment",
  "Orders",
  "Analytics",
  "Network",
  "Recommendations",
];

export { roles, nav, icons, pages };
