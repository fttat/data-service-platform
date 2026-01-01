import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DatasourceList from './pages/datasource/DatasourceList'
import DataQuery from './pages/datasource/DataQuery'
import ApiList from './pages/api/ApiList'
import UserList from './pages/permission/UserList'
import RoleList from './pages/permission/RoleList'
import DeptList from './pages/permission/DeptList'
import MenuList from './pages/system/MenuList'
import DictList from './pages/system/DictList'
import ConfigList from './pages/system/ConfigList'
// 数据服务模块
import DataServiceLayout from './layouts/DataServiceLayout'
import DsApiList from './pages/dataservice/DsApiList'
import FunctionList from './pages/dataservice/FunctionList'
import PushTaskList from './pages/dataservice/PushTaskList'
import AppList from './pages/dataservice/AppList'
import ApiCallLogList from './pages/dataservice/ApiCallLogList'
import ApiCreate from './pages/dataservice/ApiCreate'
import ApiEditor from './pages/dataservice/ApiEditor'
import { useAuthStore } from './store/authStore'

// 路由守卫组件
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token)
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="datasource" element={<DatasourceList />} />
          <Route path="datasource/query" element={<DataQuery />} />
          <Route path="api" element={<ApiList />} />
          <Route path="permission/user" element={<UserList />} />
          <Route path="permission/role" element={<RoleList />} />
          <Route path="permission/dept" element={<DeptList />} />
          <Route path="system/menu" element={<MenuList />} />
          <Route path="system/dict" element={<DictList />} />
          <Route path="system/config" element={<ConfigList />} />
          {/* 数据服务模块 - 使用独立布局 */}
          <Route path="dataservice" element={<DataServiceLayout />}>
            <Route index element={<Navigate to="/dataservice/api" replace />} />
            <Route path="api" element={<DsApiList />} />
            <Route path="api/create" element={<ApiCreate />} />
            <Route path="api/edit/:id" element={<ApiEditor />} />
            <Route path="function" element={<FunctionList />} />
            <Route path="push-task" element={<PushTaskList />} />
            <Route path="app" element={<AppList />} />
            <Route path="call-log" element={<ApiCallLogList />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

