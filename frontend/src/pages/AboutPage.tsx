import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">About HostelHub</h1>
        <p className="text-gray-500 text-lg">
          A modern, secure hostel management system built with Java 21, Spring Boot, and React.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Backend</h2>
          <ul className="space-y-2 text-sm text-gray-600">
            {['Java 21 + Spring Boot', 'PostgreSQL', 'JWT Authentication', 'BCrypt Password Hashing',
              'Role-Based Authorization', 'Tenant Isolation', 'Room Management'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Frontend</h2>
          <ul className="space-y-2 text-sm text-gray-600">
            {['React 19 + TypeScript', 'Vite', 'Tailwind CSS v3', 'React Router v7',
              'Axios', 'Context API', 'Component-based architecture'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Link to="/" className="btn-secondary">← Back to home</Link>
    </div>
  );
}
