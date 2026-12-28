import { Link } from 'react-router-dom';
import { buttonClasses } from '@/components/common/Button';
import useDocumentTitle from '@/hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 text-6xl font-semibold">Page not found</h1>
      <p className="mt-4 max-w-md text-stone">The page you're looking for doesn't exist or has moved.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className={buttonClasses({ size: 'lg' })}>Back to home</Link>
        <Link to="/shop" className={buttonClasses({ variant: 'outline', size: 'lg' })}>Shop furniture</Link>
      </div>
    </div>
  );
}   