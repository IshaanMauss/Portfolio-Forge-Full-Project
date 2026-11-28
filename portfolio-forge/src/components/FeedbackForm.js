import React, { useRef, useState } from 'react';
import { db } from '../firebase/config';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { submitRating } from '../api/ratingAPI';
import './FeedbackForm.css';

const MAX_COMMENT = 1000;

// Signed-in users only (enforced by firestore.rules too). One small document per submission.
function FeedbackForm({ closeToast, portfolioOwnerId, currentUser }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inFlight = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) { toast.warn('Please sign in to leave feedback.'); return; }
    if (rating === 0) { toast.warn('Please select a star rating.'); return; }
    const text = comment.trim();
    if (!text) { toast.warn('Please leave a comment.'); return; }
    if (inFlight.current) return;
    inFlight.current = true;
    setIsSubmitting(true);
    try {
      // One entry per user (id = uid): sending twice overwrites instead of duplicating.
      await setDoc(doc(db, 'feedback', currentUser.uid), {
        portfolioContextId: String(portfolioOwnerId || '').slice(0, 128),
        submitterId: currentUser.uid,
        submitterEmail: currentUser.email || '',
        rating,
        comment: text.slice(0, MAX_COMMENT),
        timestamp: serverTimestamp(),
      });
      submitRating(rating);
      toast.success('Thank you for your feedback!');
      if (closeToast) closeToast();
      setRating(0);
      setComment('');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Could not submit feedback. Please try again later.');
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="feedback-form-container">
      <form onSubmit={handleSubmit}>
        <div className="star-rating" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              className={hoverRating >= star || rating >= star ? 'star-filled' : 'star-empty'}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
            >
              ★
            </span>
          ))}
        </div>
        <textarea rows="4" maxLength={MAX_COMMENT} placeholder="Share your thoughts or suggestions..." value={comment} onChange={(e) => setComment(e.target.value)} required />
        <button type="submit" className="add-btn" disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Feedback'}</button>
      </form>
    </div>
  );
}

export default FeedbackForm;
