import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  ArrowLeft, 
  Camera, 
  Upload, 
  Wrench, 
  Bot, 
  AlertCircle, 
  ShieldCheck,
  Plus,
  X
} from 'lucide-react';
import api from '../services/api';

export const ResolutionSubmissionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [officerNotes, setOfficerNotes] = useState('');
  const [laborHours, setLaborHours] = useState(4);
  const [costIncurred, setCostIncurred] = useState(8800);
  const [media, setMedia] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await api.get(`/complaints/${id}`);
      if (res.data?.success) {
        setComplaint(res.data.complaint);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSampleAfterPhoto = () => {
    setMedia([
      ...media,
      {
        url: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
        type: 'image',
        name: `resolution_evidence_${media.length + 1}.jpg`
      }
    ]);
  };

  const handleSubmitResolution = async (e) => {
    e.preventDefault();
    if (media.length === 0) {
      setError('At least one resolution proof photograph or video is required.');
      return;
    }
    if (!officerNotes.trim()) {
      setError('Please provide detailed field completion notes.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await api.post(`/officer/complaints/${complaint._id}/resolve`, {
        officerNotes,
        laborHours: Number(laborHours),
        costIncurred: Number(costIncurred),
        media
      });

      if (res.data?.success) {
        navigate(`/complaint/${complaint.complaintNumber}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Resolution submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !complaint) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <CheckCircle2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to={`/complaint/${complaint.complaintNumber}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Complaint View
          </Link>
          <span className="text-xs text-slate-400 font-mono">
            {complaint.complaintNumber}
          </span>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 uppercase tracking-widest">
            <CheckCircle2 className="w-4 h-4" />
            Field Engineering Resolution Desk
          </div>
          <h1 className="text-2xl font-black text-navy-900">
            Submit Grievance Resolution Proof
          </h1>
          <p className="text-xs text-slate-500">
            Upload verified after-remediation photographs and completion notes. Agent 7 will analyze before-and-after evidence and submit the file for citizen verification.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmitResolution} className="space-y-6">
          {/* Original Defect Reference */}
          <div className="bg-slate-100 rounded-xl p-4 border border-slate-200 text-xs space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">Grievance Under Remediation:</span>
            <p className="font-bold text-navy-900 text-sm">{complaint.title}</p>
            <p className="text-slate-600">{complaint.description}</p>
          </div>

          {/* After Photos Upload */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-navy-900">
                1. Upload Resolution Proof Media (Photos / Videos) *
              </h3>
              <button
                type="button"
                onClick={handleAddSampleAfterPhoto}
                className="text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-1 rounded-lg border border-teal-200 transition"
              >
                + Attach Demo Restored Photo
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {media.map((item, idx) => (
                <div key={idx} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 group">
                  <img src={item.url} alt="Resolution" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMedia(media.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center opacity-80 hover:opacity-100"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute bottom-1 left-1 text-[10px] bg-teal-900/80 text-white px-1.5 py-0.5 rounded">
                    Proof #{idx + 1}
                  </span>
                </div>
              ))}

              {media.length === 0 && (
                <div className="col-span-full py-8 border-2 border-dashed border-slate-300 rounded-xl text-center flex flex-col items-center justify-center">
                  <Camera className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-bold text-slate-600">No resolution proof photos attached</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Click "Attach Demo Restored Photo" above to test resolution.</p>
                </div>
              )}
            </div>
          </div>

          {/* Completion Report Notes */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-navy-900 pb-2 border-b border-slate-100">
              2. Field Remediation Report & Metrics
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Officer Completion Report *
              </label>
              <textarea
                rows={4}
                required
                value={officerNotes}
                onChange={(e) => setOfficerNotes(e.target.value)}
                placeholder="Describe exact work executed (e.g. trench excavated, cracked collar replaced with DI mechanical clamp, sub-base rolled and compacted with hot bituminous mix, road reopened)..."
                className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Actual Labor Hours Spent
                </label>
                <input
                  type="number"
                  min={1}
                  value={laborHours}
                  onChange={(e) => setLaborHours(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Actual Material & Logistics Cost Incurred (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={costIncurred}
                  onChange={(e) => setCostIncurred(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm">
            <div className="text-xs text-slate-500">
              ⚡ Will trigger <span className="font-bold text-navy-900">Agent 7 (Resolution Verification Agent)</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Submitting & AI Verifying...' : 'Submit for Citizen Sign-off'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResolutionSubmissionPage;
