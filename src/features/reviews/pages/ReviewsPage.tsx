import React, { useEffect, useState } from 'react';
import type { Review } from '@/types';
import { reviewRepository } from '@/lib/database/repositories';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { Star, MessageSquarePlus, CheckCircle2, ShieldCheck, HeartHandshake } from 'lucide-react';
import { formatDate } from '@/lib/formatting/formatters';

export const ReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Review submission state
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const approved = await reviewRepository.listApproved();
        setReviews(approved);
      } catch (err) {
        console.error('Failed to load reviews', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!customerName.trim()) errs.customerName = 'Please enter your name.';
    if (!reviewText.trim()) errs.reviewText = 'Please write a brief review.';
    if (customerEmail.trim() && !/^\S+@\S+\.\S+$/.test(customerEmail)) {
      errs.customerEmail = 'Please enter a valid email address.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await reviewRepository.submit({
        customerName: customerName.trim(),
        rating,
        reviewText: reviewText.trim(),
        customerEmail: customerEmail.trim() || undefined,
      });
      setIsSuccess(true);
    } catch (err: any) {
      setErrors({ form: err.message || 'Failed to submit review.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetModal = () => {
    setIsSuccess(false);
    setCustomerName('');
    setReviewText('');
    setRating(5);
    setErrors({});
    setIsModalOpen(false);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading customer reviews..." />;
  }

  // Calculate average rating
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-brand-600 uppercase tracking-wider mb-1">
            <HeartHandshake className="w-4 h-4" />
            <span>Customer Feedback</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
            Customer Reviews & Owner Replies
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            Read verified customer experiences from local businesses, schools, and residents in Gandhidham.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="flex items-center justify-end space-x-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              <span className="font-bold text-slate-800">{avgRating}</span> out of 5 stars ({reviews.length} reviews)
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => setIsModalOpen(true)}
            leftIcon={<MessageSquarePlus className="w-4 h-4" />}
          >
            Write a Review
          </Button>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                "{rev.reviewText}"
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="font-bold text-xs text-slate-900">{rev.customerName}</div>
              <div className="text-[10px] text-slate-400">Verified Local Customer</div>

              {/* Owner Official Response */}
              {rev.ownerResponse && (
                <div className="mt-3 p-3 bg-slate-50 rounded-xl border-l-2 border-brand-500 text-xs text-slate-600 space-y-1">
                  <div className="flex items-center space-x-1.5 text-navy-950 font-bold text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                    <span>Response from Galaxy Computers</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-600">
                    {rev.ownerResponse}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Review Submission Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleResetModal}
        title={isSuccess ? undefined : 'Share Your Experience'}
        description={isSuccess ? undefined : 'Your review will be reviewed by the store manager before publishing.'}
        maxWidth="md"
      >
        {isSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Review Submitted!</h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
              Thank you, <span className="font-semibold text-slate-900">{customerName}</span>. Your review has entered moderation. It will be published publicly once verified by Galaxy Computers.
            </p>
            <div className="pt-2">
              <Button variant="primary" onClick={handleResetModal} className="w-full">
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.form && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                {errors.form}
              </div>
            )}

            {/* Star Rating Selector */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Star Rating</label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform"
                    aria-label={`${star} Stars`}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-slate-600 ml-2">{rating} out of 5</span>
              </div>
            </div>

            <Input
              label="Your Full Name"
              placeholder="e.g. Sanjay Sharma"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              error={errors.customerName}
              required
            />

            <Input
              label="Email Address (Optional, for verification only)"
              type="email"
              placeholder="sanjay@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              error={errors.customerEmail}
              hint="Your email will never be published publicly."
            />

            <Textarea
              label="Your Feedback / Review"
              placeholder="Tell others about your experience with our computer products, laptop repairs, or CCTV installation in Gandhidham..."
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              error={errors.reviewText}
              required
            />

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
              <strong>Privacy & Moderation Notice:</strong> New reviews enter a pending status to prevent spam and impersonation. We do not claim reviews are verified purchases unless physically confirmed by store records.
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <Button type="button" variant="ghost" onClick={handleResetModal}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Submit for Moderation
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
