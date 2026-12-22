import type { RouteObject } from 'react-router'
import OrdersPage from './OrdersPage'
import OrderDetailPage from './OrderDetailPage'

export const orderRoutes: RouteObject[] = [
  { path: '/orders', element: <OrdersPage /> },
  { path: '/orders/:id', element: <OrderDetailPage /> },
]
