import { Routes, Route, Navigate } from 'react-router-dom'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import Courses from './pages/Courses'
import Enrollments from './pages/Enrollments'
import Sessions from './pages/Sessions'
import Attendance from './pages/Attendance'
import Payments from './pages/Payments'
import VerifyPayments from './pages/VerifyPayments'
import Users from './pages/Users'
import Subjects from './pages/Subjects'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import NotFound from './pages/NotFound'
import { useAuth } from './context/AuthContext'
import PaymentsReport from './pages/PaymentsReport'


export default function App() {
  const { user } = useAuth()

  return (
    <div>
      {user ? (<NavBar />) : null}
      <div className="">
        <Routes>
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute roles={['ADMIN']}><Courses /></ProtectedRoute>} />
          {/* <Route path="/enrollments" element={<ProtectedRoute><Enrollments /></ProtectedRoute>} /> */}
          <Route path="/enrollments" element={<ProtectedRoute roles={['ADMIN','TEACHER','STUDENT']}><Enrollments/></ProtectedRoute>} />
          {/* <Route path="/sessions" element={<ProtectedRoute><Sessions /></ProtectedRoute>} /> */}
          <Route path="/sessions" element={<ProtectedRoute roles={['ADMIN','TEACHER']}><Sessions/></ProtectedRoute>} />
          {/* <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} /> */}
          <Route path="/attendance" element={<ProtectedRoute roles={['ADMIN','TEACHER']}><Attendance/></ProtectedRoute>} />
          {/* <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} /> */}
          <Route path="/payments" element={<ProtectedRoute roles={['STUDENT','ADMIN']}><Payments/></ProtectedRoute>} />
          <Route path="/verify-payments" element={<ProtectedRoute><VerifyPayments /></ProtectedRoute>} />
          {/* <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} /> */}
          <Route path="/users" element={<ProtectedRoute roles={['ADMIN']}><Users/></ProtectedRoute>} />
          {/* <Route path="/subjects" element={<ProtectedRoute><Subjects /></ProtectedRoute>} /> */}
          <Route path="/subjects" element={<ProtectedRoute roles={['ADMIN']}><Subjects/></ProtectedRoute>} />
          <Route path="/payments-report" element={<ProtectedRoute roles={['ADMIN','TEACHER']}><PaymentsReport/></ProtectedRoute>} />


          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />


          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  )
}