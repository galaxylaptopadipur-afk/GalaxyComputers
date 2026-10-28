import React, { useEffect, useState } from 'react';
import type { Review, ReviewStatus } from '@/types';
import { reviewRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { ReviewStatusBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatDate } from '@/lib/formatting/formatters';
import {
  Star,
  CheckCircle,
  XCircle,
  MessageSquare,
  Trash2,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | ''>('');
  const [isLoading, setIsLoading] = useState(true);

  // Response composer modal
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [ownerReplyDraft, setOwnerReplyDraft] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const list = await reviewRepository.listAll(statusFilter || undefined);
      setReviews(list);
    } catch (err) {
      console.error('Failed to load reviews', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [statusFilter]);

  const handleUpdateStatus = async (id: string, status: ReviewStatus) => {
    try {
      await reviewRepository.moderate(id, status);
      await fetchReviews();
    } catch (err: any) {
      alert(err.message || 'Failed to update review status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this review?')) return;
    try {
      await reviewRepository.delete(id);
      await fetchReviews();
    } catch (err: any) {
      alert(err.message || 'Failed to delete review.');
    }
  };

  const handleOpenReplyModal = (rev: Review) => {
    setSelectedReview(rev);
    setOwnerReplyDraft(rev.ownerResponse || '');
  };

  const handleSaveOwnerReply = async () => {
    if (!selectedReview) return;
    setIsReplying(true);
    try {
      await reviewRepository.moderate(
        selectedReview.id,
        selectedReview.status === 'pending' ? 'approved' : selectedReview.status,
        ownerReplyDraft.trim(),
        'admin-1'
      );
      setSelectedReview(null);
      await fetchReviews();
    } catch (err: any) {
      alert(err.message || 'Failed to save owner response.');
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Customer Reviews Moderation
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Approve, reject, hide customer reviews, and publish official store replies.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center space-x-1.5 bg-slate-200/70 p-1 rounded-xl text-xs">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === '' ? 'bg-white text-navy-950 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'pending' ? 'bg-white text-amber-700 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setStatusFilter('approved')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'approved' ? 'bg-white text-emerald-700 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setStatusFilter('rejected')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              statusFilter === 'rejected' ? 'bg-white text-rose-700 shadow-xs font-bold' : 'text-slate-600'
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading customer reviews..." />
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <Star className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No reviews found</h4>
            <p className="text-xs text-slate-500">No submissions matching the selected status.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-5 hover:bg-slate-50/50 transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-sm text-slate-900">{rev.customerName}</span>
                    <div className="flex items-center text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <ReviewStatusBadge status={rev.status} />
                  </div>

                  <div className="text-xs text-slate-400">
                    {formatDate(rev.createdAt)}
                    {rev.customerEmail && <span className="ml-2 font-mono text-slate-500">({rev.customerEmail})</span>}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic bg-slate-50/60 p-3 rounded-xl border border-slate-100">
                  "{rev.reviewText}"
                </p>

                {/* Owner Reply Display */}
                {rev.ownerResponse && (
                  <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-100 text-xs text-slate-700 space-y-1">
                    <div className="flex items-center space-x-1.5 font-bold text-brand-900 text-[11px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                      <span>Official Owner Response Published:</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-700">{rev.ownerResponse}</p>
                  </div>
                )}

                {/* Actions Toolbar */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center space-x-2">
                    {rev.status !== 'approved' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleUpdateStatus(rev.id, 'approved')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-xs py-1"
                        leftIcon={<CheckCircle className="w-3.5 h-3.5" />}
                      >
                        Approve
                      </Button>
                    )}

                    {rev.status !== 'rejected' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateStatus(rev.id, 'rejected')}
                        className="text-xs py-1 text-rose-600 border-rose-200 hover:bg-rose-50"
                        leftIcon={<XCircle className="w-3.5 h-3.5" />}
                      >
                        Reject
                      </Button>
                    )}

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenReplyModal(rev)}
                      className="text-xs py-1"
                      leftIcon={<MessageSquare className="w-3.5 h-3.5 text-brand-600" />}
                    >
                      {rev.ownerResponse ? 'Edit Owner Response' : 'Reply as Owner'}
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(rev.id)}
                    className="text-xs py-1 text-slate-400 hover:text-red-500"
                    title="Delete review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Owner Reply Modal */}
      {selectedReview && (
        <Modal
          isOpen={Boolean(selectedReview)}
          onClose={() => setSelectedReview(null)}
          title={`Reply to ${selectedReview.customerName}`}
          description="Your official owner response will be shown publicly beneath the customer review."
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 italic">
              "{selectedReview.reviewText}"
            </div>

            <Textarea
              label="Official Owner Response"
              placeholder="e.g. Thank you for your feedback! We are always glad to assist with your computer requirements in Gandhidham."
              rows={4}
              value={ownerReplyDraft}
              onChange={(e) => setOwnerReplyDraft(e.target.value)}
              required
            />

            <div className="flex items-center justify-end space-x-3 pt-2">
              <Button variant="ghost" onClick={() => setSelectedReview(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSaveOwnerReply}
                isLoading={isReplying}
              >
                Publish Response
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
