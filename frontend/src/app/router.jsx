
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AuthLayout, DashboardLayout, ProtectedRoute } from "@/shared";

import CreateUser from "@/features/create/CreateUser";
import CreateUserLogin from "@/features/create/CreateUserLogin";
import CreateSupplier from "@/features/create/CreateSupplier";
import CreateInventory from "@/features/create/CreateInventory";
import CreateProduct from "@/features/create/CreateProduct";
import CreateOrder from "@/features/create/CreateOrder";

import { UserListPage } from "@/features/users";
import { InventoryListPage } from "@/features/inventory";
import { HomePage } from "@/features/home";
import { SupplierListPage } from "@/features/suppliers";
import { ProductListPage } from "../features/products";
import { OrderListPage } from "../features/order";
import { KitchenPage } from "@/features/kitchen";

import RecoverPassword from "@/features/password/pages/RecoverPassword";
import VerifyCode from "@/features/password/pages/VerifyCode";
import ResetPassword from "@/features/password/pages/ResetPassword";

import ReadUser from "../features/users/pages/ReadUser";
import MyProfile from "../features/users/pages/MyProfile";
import EditMyProfile from "../features/users/pages/EditMyProfile";
import ReadSupplier from "../features/suppliers/pages/ReadSupplier";
import ReadOrder from "../features/order/pages/ReadOrder";
import ReadProduct from "../features/products/pages/ReadProduct";
import ReadInventory from "../features/inventory/pages/ReadInventory";
import ReadMenu from "../features/read/ReadMenu";

import UpdateUser from "@/features/update/users/UpdateUser";
import UpdateSupplier from "@/features/update/suppliers/UpdateSupplier";
import UpdateInventory from "@/features/update/inventory/UpdateInventory";
import UpdateProduct from "@/features/update/products/UpdateProduct";
import UpdateOrder from "@/features/update/order/UpdateOrder";

import { AccessPage } from "@/features/access";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/auth" replace />,
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      {
        index: true,
      },
    ],
  },
  {
    path: "/recover-password",
    element: <RecoverPassword />,
  },
  {
    path: "/verify-code",
    element: <VerifyCode />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  {
    path: "/CreateUserLogin",
    element: <CreateUserLogin />,
    children: [
      {
        index: true,
      },
    ],
  },
  {
    path: "/HomePage",
    element: (
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true },
      {
        path: "access",
        element: (
          <ProtectedRoute role="Administrador">
            <AccessPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "userList",
        element: (
          <ProtectedRoute permission="list_user">
            <UserListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "myProfile",
        element: (
          <ProtectedRoute>
            <MyProfile />
          </ProtectedRoute>
        ),
      },
      {
        path: "inventoryList",
        element: (
          <ProtectedRoute permission="list_inventory">
            <InventoryListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "supplierList",
        element: (
          <ProtectedRoute permission="list_supplier">
            <SupplierListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "productList",
        element: (
          <ProtectedRoute permission="list_product">
            <ProductListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "orderList",
        element: (
          <ProtectedRoute permission="list_order">
            <OrderListPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "kitchen",
        element: (
          <ProtectedRoute permission="prepare_order">
            <KitchenPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard/userRead/:id",
        element: (
          <ProtectedRoute permission="list_user">
            <ReadUser />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard/supplierRead/:id",
        element: (
          <ProtectedRoute permission="list_supplier">
            <ReadSupplier />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard/orderRead/:id",
        element: (
          <ProtectedRoute permission="list_order">
            <ReadOrder />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard/productRead/:id",
        element: (
          <ProtectedRoute permission="list_product">
            <ReadProduct />
          </ProtectedRoute>
        ),
      },
      {
        path: "/dashboard/inventoryRead/:id",
        element: (
          <ProtectedRoute permission="list_inventory">
            <ReadInventory />
          </ProtectedRoute>
        ),
      },
      { path: "/dashboard/readMenu", element: <ReadMenu /> },
    ],
  },

  // Formularios de crear y editar: dentro del panel (Navbar y fondo del layout),
  // con la misma URL de antes y con su permiso.
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/CreateUser",
        element: (
          <ProtectedRoute permission="create_user">
            <CreateUser />
          </ProtectedRoute>
        ),
      },
      {
        path: "/UpdateUser/:id",
        element: (
          <ProtectedRoute permission="update_user">
            <UpdateUser />
          </ProtectedRoute>
        ),
      },
      { path: "/EditMyProfile", element: <EditMyProfile /> },
      {
        path: "/CreateProduct",
        element: (
          <ProtectedRoute permission="create_product">
            <CreateProduct />
          </ProtectedRoute>
        ),
      },
      {
        path: "/UpdateProduct/:id",
        element: (
          <ProtectedRoute permission="update_product">
            <UpdateProduct />
          </ProtectedRoute>
        ),
      },
      {
        path: "/CreateInventory",
        element: (
          <ProtectedRoute permission="create_inventory">
            <CreateInventory />
          </ProtectedRoute>
        ),
      },
      {
        path: "/UpdateInventory/:id",
        element: (
          <ProtectedRoute permission="update_inventory">
            <UpdateInventory />
          </ProtectedRoute>
        ),
      },
      {
        path: "/CreateSupplier",
        element: (
          <ProtectedRoute permission="create_supplier">
            <CreateSupplier />
          </ProtectedRoute>
        ),
      },
      {
        path: "/UpdateSupplier/:id",
        element: (
          <ProtectedRoute permission="update_supplier">
            <UpdateSupplier />
          </ProtectedRoute>
        ),
      },
      {
        path: "/CreateOrder",
        element: (
          <ProtectedRoute permission="create_order">
            <CreateOrder />
          </ProtectedRoute>
        ),
      },
      {
        path: "/UpdateOrder/:id",
        element: (
          <ProtectedRoute permission="update_order">
            <UpdateOrder />
          </ProtectedRoute>
        ),
      },                        
    ],
  },
]);

export default router;
