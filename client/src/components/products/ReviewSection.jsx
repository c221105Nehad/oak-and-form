import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';
import { Input, Textarea } from '@/components/common/Input';
import { StarRating, StarInput } from '@/components/common/StarRating';
import { ErrorState } from '@/components/common/Feedback';
import Pagination from '@/components/common/Pagination';
import { useAuth } from '@/context/AuthContext';
import useFetch from '@/hooks/useFetch';
import { reviewService } from '@/services/catalogService';
import { formatDate } from '@/utils/format';

export default function ReviewSection({ product }) {
  const { user } = useAuth();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(() => reviewService.list(product._id, { page, limit: 5 }), [product._id, page]);

  const [form, setForm] = useState({ rating: 0, title: '', comment: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const distribution = data?.data.distribution || {};
  const total = Object.values(distribution).reduce((a, b) => a + b, 0);
  const average = total ? Object.entries(distribution).reduce((s, [star, n]) => s + Number(star) * n, 0) / total : 0;

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!form.rating) v.rating = 'Choose a star rating';
    if (form.comment.trim().length < 5) v.comment = 'Please write at least 5 characters';
    setErrors(v);
    if (Object.keys(v).length) return;
    setSubmitting(true);
    try {
      const res = await reviewService.create({ productId: product._id, ...form, title: form.title.trim(), comment: form.comment.trim() });
      toast.success(res.message);
      setForm({ rating: 0, title: '', comment: '' });
      setPage(1);
      reload();
    } catch (err) {
      setErrors({ form: err.userMessage, ...err.fieldErrors });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-24">
      <h2 id="reviews-heading" className="text-3xl font-semibold">Customer reviews</h2>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr]">
        <div>
          {total > 0 ? (
            <>
              <p className="text-5xl font-semibold">{average.toFixed(1)}</p>
              <div className="mt-2"><StarRating value={average} count={total} size="lg" /></div>
              <ul className="mt-5 space-y-2">
                {[5, 4, 3, 2, 1].map((star) => (
                  <li key={star} className="flex items-center gap-3 text-sm">
                    <span className="w-10">{star} star</span>
                    <span className="h-2 flex-1 bg-sand"><span className="block h-full bg-oak" style={{ width: `${total ? ((distribution[star] || 0) / total) * 100 : 0}%` }} /></span>
                    <span className="w-6 text-right text-stone">{distribution[star] || 0}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            !loading && <p className="text-stone">No reviews yet. Be the first to share your experience.</p>
          )}
        </div>

        <div>
          {error && <ErrorState message={error} onRetry={reload} />}
          <ul className="divide-y divide-beige">
            {(data?.data.reviews || []).map((r) => (
              <li key={r._id} className="py-5 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StarRating value={r.rating} />
                  {r.verifiedPurchase && <span className="inline-flex items-center gap-1 text-xs font-medium text-green-800"><BadgeCheck className="h-4 w-4" aria-hidden="true" />Verified purchase</span>}
                </div>
                {r.title && <h3 className="mt-2 font-sans text-base font-semibold">{r.title}</h3>}
                <p className="mt-1 text-sm">{r.comment}</p>
                <p className="mt-2 text-xs text-stone">{r.user?.name || 'Customer'} · {formatDate(r.createdAt)}</p>
              </li>
            ))}
          </ul>
          <Pagination page={page} pages={data?.pagination?.pages} onChange={setPage} />

          <div className="mt-10 border-t border-beige pt-8">
            <h3 className="font-sans text-lg font-semibold">Write a review</h3>
            {user ? (
              <form onSubmit={submit} noValidate className="mt-4 space-y-4">
                <div>
                  <p className="mb-1.5 text-sm font-medium">Your rating</p>
                  <StarInput value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} error={errors.rating} />
                </div>
                <Input label="Title (optional)" value={form.title} maxLength={100} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
                <Textarea label="Your review" required value={form.comment} maxLength={1000} error={errors.comment} onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))} />
                {errors.form && <p role="alert" className="text-sm text-red-700">{errors.form}</p>}
                <Button type="submit" loading={submitting}>Submit review</Button>
              </form>
            ) : (
              <p className="mt-3 text-sm text-stone">
                <Link to="/login" state={{ from: location }} className="font-medium text-oak-dark underline">Log in</Link> to write a review.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}