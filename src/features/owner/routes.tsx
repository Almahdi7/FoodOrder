import OwnerLayout from "./OwnerLayout";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerRestaurant from "./pages/OwnerRestaurant";
import ManageCategories from "./pages/ManageCategories";
import ManageOrders from "./pages/ManageOrders";
import ManageProducts from "./pages/ManageProducts";

export const ownerRoutes = [
  {
    path: "/owner",
    element: <OwnerLayout />,
    children: [
      { index: true, element: <OwnerDashboard /> },
      { path: "restaurant", element: <OwnerRestaurant /> },
      { path: "categories", element: <ManageCategories /> },
      { path: "products", element: <ManageProducts /> },
      { path: "orders", element: <ManageOrders /> },
    ],
  },
];
