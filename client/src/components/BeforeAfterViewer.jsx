import React, { useState } from 'react';
import { CheckCircle, AlertTriangle, ShieldCheck, ArrowRight, Star, ThumbsUp, ThumbsDown } from 'lucide-react';
import api from '../services/api';

export const BeforeAfterViewer = ({ complaint, onVerified, isCitizen = false }) => {
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(null);

  const beforeMedia = complaint.media || [];
  const afterMedia = complaint.resolutionReport?.media || [];
  const verification = complaint.resolutionVerification || {};

  const handleFeedback = async (status) => {
    setSubmitting(true);
    try {
      const res = await api.post(`/complaints/${complaint._id}/feedback`, {
        status,
        rating: status === 'Accepted' ? rating : 1,
        comments
      });
      if (res.data.success) {
        setFeedbackSuccess(status);
        if (onVerified) onVerified(res.data.complaint);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Feedback submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-navy-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            Before-and-After Resolution Verification
          </h3>
          <p className="text-xs text-slate-500">
            Compare initial citizen complaint evidence against officer resolution proof
          </p>
        </div>
        {verification.beforeAfterConfidence && (
          <div className="flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200">
            <span className="text-xs text-teal-800 font-medium">AI Verification Score:</span>
            <span className="text-sm font-bold text-teal-700">
              {Math.round(verification.beforeAfterConfidence * 100)}%
            </span>
          </div>
        )}
      </div>

      {/* Side-by-Side Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Before Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-1 rounded border border-rose-200">
              1. Before Resolution (Citizen Evidence)
            </span>
            <span className="text-xs text-slate-400">
              {new Date(complaint.createdAt).toLocaleDateString()}
            </span>
          </div>
          
          <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative">
            {beforeMedia.length > 0 ? (
              <img 
                src={beforeMedia[0].url} 
                alt="Before Resolution" 
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'; }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                No initial photo uploaded
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[11px] px-2 py-0.5 rounded backdrop-blur">
              Original Issue: {complaint.category}
            </div>
          </div>
          <p className="text-xs text-slate-600 italic">
            "{complaint.description}"
          </p>
        </div>

        {/* After Column */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
              2. After Resolution (Officer Evidence)
            </span>
            <span className="text-xs text-slate-400">
              {complaint.resolutionReport?.completionDate 
                ? new Date(complaint.resolutionReport.completionDate).toLocaleDateString()
                : 'Pending Completion'}
            </span>
          </div>

          <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative">
            {afterMedia.length > 0 ? (
              <img 
                src={afterMedia[0].url} 
                alt="After Resolution" 
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80'; }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs p-4 text-center">
                <span>Resolution photos pending</span>
                <span className="text-[10px] text-slate-400 mt-1">Field officer has not yet uploaded completion media</span>
              </div>
            )}
            {afterMedia.length > 0 && (
              <div className="absolute bottom-2 left-2 bg-teal-900/80 text-white text-[11px] px-2 py-0.5 rounded backdrop-blur">
                Work Completed
              </div>
            )}
          </div>
          <p className="text-xs text-slate-600">
            {complaint.resolutionReport?.officerNotes 
              ? `Officer Note: ${complaint.resolutionReport.officerNotes}` 
              : 'Awaiting officer report...'}
          </p>
        </div>
      </div>

      {/* AI Verification Assessment */}
      {verification.aiVerificationSummary && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-navy-800 mb-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Agent 7: Resolution Verification Analysis
          </h4>
          <p className="text-xs text-slate-700 mb-3">
            {verification.aiVerificationSummary}
          </p>
          
          {verification.issuesResolved?.length > 0 && (
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-teal-800 uppercase">Verified Remediation:</span>
              <ul className="text-xs text-slate-600 list-disc list-inside space-y-0.5">
                {verification.issuesResolved.map((res, i) => (
                  <li key={i}>{res}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-800 font-medium">
            ⚠️ Transparency Notice: AI recommendations provide evidentiary assistance only. Official closure requires citizen verification.
          </div>
        </div>
      )}

      {/* Citizen Feedback Form (When Awaiting Citizen Verification) */}
      {complaint.status === 'Awaiting Citizen Verification' && isCitizen && !feedbackSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
          <h4 className="text-sm font-bold text-emerald-900 mb-2 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            Citizen Verification Sign-Off
          </h4>
          <p className="text-xs text-emerald-700 mb-4">
            Authorities have marked this problem resolved. Does the work satisfy your expectations?
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rate the Resolution Quality:</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-1.5 rounded transition ${rating >= star ? 'text-amber-500' : 'text-slate-300'}`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Feedback Comments (Optional):</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Share your experience or note any remaining issues..."
                rows={2}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFeedback('Accepted')}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition"
              >
                <ThumbsUp className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Accept & Close Complaint'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleFeedback('Rejected')}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition"
              >
                <ThumbsDown className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Reject (Reopen Complaint)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verified Status Banner */}
      {complaint.citizenFeedback?.verified && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
          <h5 className="text-xs font-bold text-green-900">Verified and Signed Off by Citizen</h5>
          <p className="text-xs text-green-700 mt-0.5">
            Rating: {complaint.citizenFeedback.rating}/5 stars. "{complaint.citizenFeedback.comments || 'Satisfied'}"
          </p>
        </div>
      )}
    </div>
  );
};

export default BeforeAfterViewer;
