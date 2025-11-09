// // import { Link, NavLink } from 'react-router-dom'
// // import { useAuth } from '../context/AuthContext'


// // const link = ({ isActive }) => `px-3 py-2 rounded-md ${isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`


// // export default function NavBar() {
// //     const { user, logout } = useAuth()
// //     return (
// //         <nav className="bg-white shadow-sm">
// //             <div className="container flex items-center gap-3 py-3">
// //                 <Link to="/" className="font-semibold">LMS</Link>
// //                 <NavLink to="/" className={link}>Dashboard</NavLink>
// //                 <NavLink to="/courses" className={link}>Courses</NavLink>
// //                 <NavLink to="/enrollments" className={link}>Enrollments</NavLink>
// //                 <NavLink to="/sessions" className={link}>Sessions</NavLink>
// //                 <NavLink to="/attendance" className={link}>Attendance</NavLink>
// //                 <NavLink to="/payments" className={link}>Payments</NavLink>
// //                 <NavLink to="/verify-payments" className={link}>Verify</NavLink>
// //                 <NavLink to="/users" className={link}>Users</NavLink>
// //                 <NavLink to="/subjects" className={link}>Subjects</NavLink>
// //                 <div className="ml-auto flex items-center gap-3">
// //                     {user ? (
// //                         <>
// //                             <span className="text-sm text-gray-600">{user.name} <span className="text-xs text-gray-400">({user.role})</span></span>
// //                             <button className="btn" onClick={logout}>Logout</button>
// //                         </>
// //                     ) : (
// //                         <>
// //                             <NavLink to="/login" className={link}>Login</NavLink>
// //                             <NavLink to="/register" className={link}>Register</NavLink>
// //                         </>
// //                     )}
// //                 </div>
// //             </div>
// //         </nav>
// //     )
// // }

// import { Link, NavLink } from 'react-router-dom'
// import { useAuth } from '../context/AuthContext'

// const navClass = ({ isActive }) =>
//     `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
//     }`

// export default function NavBar() {
//     const { user, logout } = useAuth()

//     // Build menu by role
//     const common = [
//         { to: '/', label: 'Dashboard' },
//         { to: '/courses', label: 'Courses' },
//     ]

//     const studentLinks = [
//         { to: '/enrollments', label: 'Enrollments' },
//         { to: '/payments', label: 'Payments' },
//     ]

//     const teacherLinks = [
//         { to: '/sessions', label: 'Sessions' },
//         { to: '/attendance', label: 'Attendance' },
//         { to: '/verify-payments', label: 'Verify' },
//     ]

//     const adminLinks = [
//         { to: '/users', label: 'Users' },
//         { to: '/subjects', label: 'Subjects' },
//         { to: '/verify-payments', label: 'Verify' },
//         { to: '/enrollments', label: 'Enrollments' }, // optional for admin overview
//     ]

//     const roleLinks =
//         user?.role === 'ADMIN'
//             ? adminLinks
//             : user?.role === 'TEACHER'
//                 ? teacherLinks
//                 : user?.role === 'STUDENT'
//                     ? studentLinks
//                     : []

//     return (
//         <nav className="bg-white shadow-sm">
//             <div className="container flex items-center gap-3 py-3">
//                 <Link to="/" className="font-semibold">LMS</Link>

//                 {[...common, ...roleLinks].map(link => (
//                     <NavLink key={link.to} to={link.to} className={navClass}>
//                         {link.label}
//                     </NavLink>
//                 ))}

//                 <div className="ml-auto flex items-center gap-3">
//                     {user ? (
//                         <>
//                             <span className="text-sm text-gray-600">
//                                 {user.name}{' '}
//                                 <span className="text-xs text-gray-400">({user.role})</span>
//                             </span>
//                             <button className="btn" onClick={logout}>Logout</button>
//                         </>
//                     ) : (
//                         <>
//                             <NavLink to="/login" className={navClass}>Login</NavLink>
//                             <NavLink to="/register" className={navClass}>Register</NavLink>
//                         </>
//                     )}
//                 </div>
//             </div>
//         </nav>
//     )
// }

import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navClass = ({ isActive }) =>
  `block px-3 py-2 rounded-md text-sm font-medium ${
    isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
  }`

export default function NavBar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Build menu by role
  const common = useMemo(() => [
    { to: '/', label: 'Dashboard' },
    // { to: '/courses', label: 'Courses' },
  ], [])

  const studentLinks = useMemo(() => [
    // { to: '/enrollments', label: 'Enrollments' },
    { to: '/payments', label: 'Payments' },
    { to: '/sessions', label: 'Sessions' },
  ], [])

  const teacherLinks = useMemo(() => [
    { to: '/sessions', label: 'Sessions' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/verify-payments', label: 'Verify' },
    { to: '/payments-report', label: 'Payments Report' },
  ], [])

  const adminLinks = useMemo(() => [
    { to: '/users', label: 'Users' },
    { to: '/subjects', label: 'Subjects' },
    { to: '/verify-payments', label: 'Verify' },
    { to: '/enrollments', label: 'Enrollments' },
    { to: '/courses', label: 'Courses' },
    { to: '/payments-report', label: 'Payments Report' },
  ], [])

  const roleLinks = useMemo(() => {
    switch (user?.role) {
      case 'ADMIN': return adminLinks
      case 'TEACHER': return teacherLinks
      case 'STUDENT': return studentLinks
      default: return []
    }
  }, [user?.role, adminLinks, teacherLinks, studentLinks])

  const allLinks = [...common, ...roleLinks]

  console.log({ allLinks });

  const closeDrawer = () => setOpen(false)

  return (
    <header className="bg-white shadow-sm sticky top-0 z-30 px-6">
      {/* Top bar */}
      <div className="container flex items-center gap-3 py-3">
        {/* Mobile: burger */}
        <button
          className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-gray-100"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18"/>
          </svg>
        </button>

        {/* Brand */}
        <Link to="/" className="font-semibold">LMS</Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {allLinks.map(link => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="ml-auto hidden md:flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-gray-600">
                {user.name} <span className="text-xs text-gray-400">({user.role})</span>
              </span>
              <button className="btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>Login</NavLink>
              <NavLink to="/register" className={navClass}>Register</NavLink>
            </>
          )}
        </div>
      </div>

      {/* Mobile drawer (off-canvas) */}
      <div
        className={`fixed inset-0 z-40 md:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
          onClick={closeDrawer}
        />

        {/* Panel */}
        <div
          className={`absolute inset-y-0 left-0 w-72 bg-white shadow-xl transform transition-transform
                      ${open ? 'translate-x-0' : '-translate-x-full'}`}
          role="dialog"
          aria-label="Mobile menu"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <span className="font-semibold">LMS Menu</span>
            <button
              className="rounded-md p-2 hover:bg-gray-100"
              aria-label="Close menu"
              onClick={closeDrawer}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2">
                <path d="M6 6l12 12M18 6l-12 12"/>
              </svg>
            </button>
          </div>

          <nav className="px-2 py-3 space-y-1">
            {allLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md ${
                    isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
                onClick={closeDrawer}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto border-t px-4 py-3">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-gray-500">{user.role}</div>
                </div>
                <button className="btn" onClick={() => { closeDrawer(); logout() }}>
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <NavLink to="/login" className="btn flex-1" onClick={closeDrawer}>Login</NavLink>
                <NavLink to="/register" className="btn flex-1" onClick={closeDrawer}>Register</NavLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
