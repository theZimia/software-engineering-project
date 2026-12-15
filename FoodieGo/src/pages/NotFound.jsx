// pages/NotFound.jsx - shown for any URL that does not exist.
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/StatusMessage.jsx';

export default function NotFound() {
  return (
    <main className="page">
      <EmptyState icon="🍽️" title="Page not found">
        <p>The page you are looking for does not exist.</p>
        <Link className="btn btn-primary" to="/">
          Back to home
        </Link>
      </EmptyState>
    </main>
  );
}
