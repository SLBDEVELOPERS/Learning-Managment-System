import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import { listUsers } from '../api/users'
import { listSubjects } from '../api/subjects'
import { listCourses } from '../api/courses'
import { listEnrollments } from '../api/enrollments'
import { listSessions } from '../api/sessions'
import { listPaymentProofs } from '../api/payments'
import { listPaymentsReport } from '../api/reports' 


// Modern card components
function StatCard({ label, value, icon, trend, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={`text-xs mt-2 ${trend.value > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend.value > 0 ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        {icon && (
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

function QuickActionCard({ title, description, to, icon, color = "blue" }) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    green: "bg-green-50 text-green-600 border-green-200",
    purple: "bg-purple-50 text-purple-600 border-purple-200",
    orange: "bg-orange-50 text-orange-600 border-orange-200"
  }

  return (
    <Link
      to={to}
      className={`block rounded-2xl border p-6 hover:shadow-lg transition-all duration-300 hover:scale-105 ${colorClasses[color]}`}
    >
      <div className="flex items-center gap-4">
        {icon && <div className="text-2xl">{icon}</div>}
        <div>
          <h3 className="font-semibold text-lg mb-1">{title}</h3>
          <p className="text-sm opacity-80">{description}</p>
        </div>
      </div>
    </Link>
  )
}

function SessionCard({ session, courseMap, type = "default" }) {
  const startTime = new Date(session.startTime)
  const isUpcoming = startTime > new Date()
  
  return (
    <div className={`p-4 rounded-xl border transition-all hover:shadow-md ${
      type === 'compact' ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200'
    }`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">
            {courseMap.get(session.courseId)?.subjectName || 'Course Session'}
          </h4>
          <p className="text-sm text-gray-600 mt-1">
            {startTime.toLocaleDateString()} • {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            {courseMap.get(session.courseId)?.teacherName || 'Teacher'} • {session.location || session.meetLink || 'Location TBA'}
          </p>
        </div>
        {isUpcoming && (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
            Upcoming
          </span>
        )}
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-200 rounded-2xl p-6 animate-pulse h-24"></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gray-200 rounded-2xl p-6 animate-pulse h-64"></div>
        <div className="bg-gray-200 rounded-2xl p-6 animate-pulse h-64"></div>
      </div>
    </div>
  )
}

// Simple icons (you can replace with actual icon components)
const UsersIcon = () => <>👥</>
const CoursesIcon = () => <>📚</>
const PaymentsIcon = () => <>💰</>
const SessionsIcon = () => <>🕒</>
const SubjectsIcon = () => <>📖</>
const EnrollmentsIcon = () => <>🎓</>

export default function Dashboard() {
  const { user } = useAuth()
  const role = user?.role

  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  // Data states
  const [users, setUsers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [sessions, setSessions] = useState([])
  const [proofs, setProofs] = useState([])

    // NEW: report rows for current month
  const [reportRows, setReportRows] = useState([])

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  useEffect(() => {
    let ignore = false
    async function load() {
      try {
        setErr('')
        setLoading(true)

        if (role === 'ADMIN') {
          const [u, sj, c, e, ses, pf,rr] = await Promise.all([
            listUsers(), listSubjects(), listCourses(), listEnrollments(), 
            listSessions(), listPaymentProofs('PENDING'),
            listPaymentsReport({ year: currentYear, month: currentMonth, onlyUnpaid: false }) // <-- NEW
          ])
          if (ignore) return
          setUsers(u); setSubjects(sj); setCourses(c); setEnrollments(e); setSessions(ses); setProofs(pf); setReportRows(rr)
        } else if (role === 'TEACHER') {
          const [c, ses, pf, e,rr] = await Promise.all([
            listCourses(), listSessions(), listPaymentProofs('PENDING'), listEnrollments(),
            listPaymentsReport({ year: currentYear, month: currentMonth, onlyUnpaid: false }) 
          ])
          if (ignore) return
          setCourses(c); setSessions(ses); setProofs(pf); setEnrollments(e); setReportRows(rr)
        } else if (role === 'STUDENT') {
          const [e, ses, c] = await Promise.all([
            listEnrollments({ studentId: user.id }), listSessions(), listCourses()
          ])
          if (ignore) return
          setEnrollments(e); setSessions(ses); setCourses(c)
        }
      } catch (ex) {
        if (!ignore) setErr(ex?.response?.data?.message || 'Failed to load dashboard data')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    if (user) load()
    return () => { ignore = true }
  }, [role, user])

  // Helper maps and computed data
  const courseMap = useMemo(() => new Map(courses.map(c => [c.id, c])), [courses])
  //const now = new Date()

  // TEACHER data
  const myCourses = useMemo(
    () => (role === 'TEACHER' ? courses.filter(c => c.teacherId === user.id) : []),
    [courses, role, user]
  )
  const myCourseIds = useMemo(() => new Set(myCourses.map(c => c.id)), [myCourses])

  const teacherUpcoming = useMemo(() => 
    role === 'TEACHER' ? sessions
      .filter(s => myCourseIds.has(s.courseId) && new Date(s.startTime) > now)
      .sort((a,b) => new Date(a.startTime) - new Date(b.startTime))
      .slice(0, 3) : [], 
  [sessions, myCourseIds, now, role])

  const teacherPendingProofsCount = useMemo(() => {
    if (role !== 'TEACHER') return 0
    if (!proofs.length || !enrollments.length) return proofs.length
    const enrollMap = new Map(enrollments.map(e => [e.id, e.courseId]))
    return proofs.filter(p => enrollMap.get(p.enrollmentId) && myCourseIds.has(enrollMap.get(p.enrollmentId))).length
  }, [proofs, enrollments, myCourseIds, role])

  // STUDENT data
  const myEnrollments = useMemo(() => (role === 'STUDENT' ? enrollments : []), [enrollments, role])
  const myCourseIdsStudent = useMemo(() => new Set(myEnrollments.map(e => e.courseId)), [myEnrollments])

  const studentUpcoming = useMemo(() => 
    role === 'STUDENT' ? sessions
      .filter(s => myCourseIdsStudent.has(s.courseId) && new Date(s.startTime) > now)
      .sort((a,b) => new Date(a.startTime) - new Date(b.startTime))
      .slice(0, 3) : [], 
  [sessions, myCourseIdsStudent, now, role])

  // ADMIN data
  const upcomingAll = useMemo(() => 
    role === 'ADMIN' ? sessions
      .filter(s => new Date(s.startTime) > now)
      .sort((a,b) => new Date(a.startTime) - new Date(b.startTime))
      .slice(0, 3) : [], 
  [sessions, now, role])

    // ADMIN: sum by teacher for current month (use courseMap to get teacherId/name robustly)
  const adminTeacherTotals = useMemo(() => {
    if (role !== 'ADMIN' || !reportRows.length) return []
    const map = new Map()
    for (const r of reportRows) {
      const course = courseMap.get(r.courseId)
      const teacherId = course?.teacherId ?? `name:${r.teacherName || 'Unknown'}`
      const teacherName = course?.teacherName || r.teacherName || 'Unknown'
      const prev = map.get(teacherId) || { teacherId, teacherName, total: 0 }
      map.set(teacherId, { ...prev, total: prev.total + Number(r.amount || 0) })
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total)
  }, [role, reportRows, courseMap])

    // TEACHER: sum by course for current month (only teacher's courses)
  const teacherCourseTotals = useMemo(() => {
    if (role !== 'TEACHER' || !reportRows.length) return []
    const map = new Map()
    for (const r of reportRows) {
      const course = courseMap.get(r.courseId)
      if (!course || course.teacherId !== user.id) continue
      const key = r.courseId
      const title = `${course.subjectName} (G${course.grade} ${course.year})`
      const prev = map.get(key) || { courseId: key, courseTitle: title, total: 0 }
      map.set(key, { ...prev, total: prev.total + Number(r.amount || 0) })
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total)
  }, [role, reportRows, courseMap, user])

  if (loading) return <LoadingSkeleton />

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Welcome back, <strong>{user?.name}</strong> • 
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-medium uppercase">
                {role}
              </span>
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <div className="text-sm text-gray-500">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </div>

      {err && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700">
          {err}
        </div>
      )}

      {/* Quick Actions Grid */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {role !== 'STUDENT' && (
            <QuickActionCard
              title="Browse Courses"
              description="Explore available courses"
              to="/courses"
              icon={<CoursesIcon />}
              color="blue"
            />
          )}
          {role === 'STUDENT' && (
            <QuickActionCard
              title="My Enrollments"
              description="View or request enrollments"
              to="/enrollments"
              icon={<EnrollmentsIcon />}
              color="green"
            />
          )}
          {role !== 'STUDENT' && (
            <QuickActionCard
              title="Verify Payments"
              description="Review payment slips"
              to="/verify-payments"
              icon={<PaymentsIcon />}
              color="purple"
            />
          )}
          {role === 'ADMIN' && (
            <>
              <QuickActionCard
                title="Manage Users"
                description="Create and update users"
                to="/users"
                icon={<UsersIcon />}
                color="orange"
              />
              <QuickActionCard
                title="Manage Subjects"
                description="ICT, Maths, Science"
                to="/subjects"
                icon={<SubjectsIcon />}
                color="green"
              />
            </>
          )}
          {role === 'TEACHER' && (
            <>
              <QuickActionCard
                title="Attendance"
                description="Mark attendance records"
                to="/attendance"
                icon={<UsersIcon />}
                color="orange"
              />
              <QuickActionCard
                title="Enrollments"
                description="Review enrollment status"
                to="/enrollments"
                icon={<EnrollmentsIcon />}
                color="green"
              />
            </>
          )}
          {role === 'STUDENT' && (
            <QuickActionCard
              title="Payments"
              description="Upload payment slips"
              to="/payments"
              icon={<PaymentsIcon />}
              color="purple"
            />
          )}
        </div>
      </div>

      {/* Statistics and Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">

          {role === 'ADMIN' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Collections by Teacher — {currentYear}-{String(currentMonth).padStart(2, '0')}
                </h2>
                <Link to="/reports/payments" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Open Month-wise Report →
                </Link>
              </div>
              {adminTeacherTotals.length === 0 ? (
                <p className="text-sm text-gray-500">No collections recorded this month.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {adminTeacherTotals.map(t => (
                    <div key={t.teacherId} className="py-3 flex items-center justify-between">
                      <div className="font-medium text-gray-900">{t.teacherName}</div>
                      <div className="text-gray-900 font-semibold">
                        {t.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {role === 'TEACHER' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  My Collections by Course — {currentYear}-{String(currentMonth).padStart(2, '0')}
                </h2>
                <Link to="/reports/payments" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Open Month-wise Report →
                </Link>
              </div>
              {teacherCourseTotals.length === 0 ? (
                <p className="text-sm text-gray-500">No collections recorded this month.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {teacherCourseTotals.map(c => (
                    <div key={c.courseId} className="py-3 flex items-center justify-between">
                      <div className="font-medium text-gray-900">{c.courseTitle}</div>
                      <div className="text-gray-900 font-semibold">
                        {c.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Statistics */}
          {role === 'ADMIN' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard label="Total Users" value={users.length} icon={<UsersIcon />} />
              <StatCard label="Subjects" value={subjects.length} icon={<SubjectsIcon />} />
              <StatCard label="Courses" value={courses.length} icon={<CoursesIcon />} />
              <StatCard label="Enrollments" value={enrollments.length} icon={<EnrollmentsIcon />} />
              <StatCard label="Pending Payments" value={proofs.length} icon={<PaymentsIcon />} />
            </div>
          )}

          {role === 'TEACHER' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard label="My Courses" value={myCourses.length} icon={<CoursesIcon />} />
              <StatCard label="Upcoming Sessions" value={teacherUpcoming.length} icon={<SessionsIcon />} />
              <StatCard label="Pending Payments" value={teacherPendingProofsCount} icon={<PaymentsIcon />} />
            </div>
          )}

          {role === 'STUDENT' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard label="My Enrollments" value={myEnrollments.length} icon={<EnrollmentsIcon />} />
              <StatCard label="Upcoming Sessions" value={studentUpcoming.length} icon={<SessionsIcon />} />
              <StatCard label="Grade/Year" value={user?.grade || '—'} icon="🎓" />
            </div>
          )}

          {/* Upcoming Sessions Section */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Upcoming Sessions</h2>
              <Link 
                to="/sessions" 
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                View All →
              </Link>
            </div>
            
            <div className="space-y-4">
              {(role === 'ADMIN' && upcomingAll.length === 0) ||
               (role === 'TEACHER' && teacherUpcoming.length === 0) ||
               (role === 'STUDENT' && studentUpcoming.length === 0) ? (
                <div className="text-center py-8 text-gray-500">
                  <SessionsIcon />
                  <p className="mt-2">No upcoming sessions</p>
                </div>
              ) : (
                <>
                  {(role === 'ADMIN' ? upcomingAll : 
                    role === 'TEACHER' ? teacherUpcoming : 
                    studentUpcoming).map(session => (
                    <SessionCard 
                      key={session.id} 
                      session={session} 
                      courseMap={courseMap}
                    />
                  ))}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Additional Info */}
        <div className="space-y-6">
          {/* Recent Activity or Additional Stats */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              {role === 'ADMIN' && (
                <>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Active Courses</span>
                    <span className="font-semibold">{courses.filter(c => c.status === 'ACTIVE').length}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Teachers</span>
                    <span className="font-semibold">{users.filter(u => u.role === 'TEACHER').length}</span>
                  </div>
                </>
              )}
              {role === 'TEACHER' && (
                <>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Total Students</span>
                    <span className="font-semibold">
                      {enrollments.filter(e => myCourseIds.has(e.courseId)).length}
                    </span>
                  </div>
                </>
              )}
              {role === 'STUDENT' && (
                <>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Active Courses</span>
                    <span className="font-semibold">
                      {myEnrollments.filter(e => e.status === 'ACTIVE').length}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Additional helpful info based on role */}
          <div className="bg-blue-50 rounded-2xl p-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
            <p className="text-blue-700 text-sm">
              {role === 'STUDENT' 
                ? "Contact your teacher for course-related questions or the admin for technical support."
                : "Check the documentation or contact support if you need assistance with the platform."
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}