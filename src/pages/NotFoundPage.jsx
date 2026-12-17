import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <p className="mono text-6xl font-bold text-primary">404</p>
      <h1 className="text-xl font-semibold mt-3">Page not found</h1>
      <p className="text-ink-2 text-sm mt-1">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}
