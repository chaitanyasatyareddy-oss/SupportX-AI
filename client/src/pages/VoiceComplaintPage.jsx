import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mic, 
  MicOff, 
  Sparkles, 
  ArrowRight, 
  RotateCcw, 
  Volume2, 
  AlertCircle,
  CheckCircle2,
  Globe2
} from 'lucide-react';
import api from '../services/api';

export const VoiceComplaintPage = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [language, setLanguage] = useState('te-IN'); // Default Telugu
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check Web Speech API support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setError(`Speech recognition notice: ${event.error}. You can also type or use sample audio.`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    } else {
      setError('Web Speech API is not natively supported in this browser. You can type or use the demo voice templates.');
    }
  }, [language]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition not available. Please use demo template below.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setError('');
      try {
        recognitionRef.current.lang = language;
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSampleTelugu = () => {
    setTranscript('మా వీధిలో 3 వీధి దీపాలు వెలగడం లేదు, రాత్రి వేళల్లో భయంకరమైన చీకటిగా ఉంది. మహిళలు, వృద్ధులు నడవడానికి చాలా ఇబ్బంది పడుతున్నారు. దయచేసి వెంటనే పరిష్కరించండి.');
  };

  const handleSampleEnglish = () => {
    setTranscript('A major water pipeline burst near Banjara Hills Police Station. Clean drinking water is continuously leaking onto the main road since yesterday.');
  };

  const handleProceedToSubmission = () => {
    if (!transcript) {
      setError('Please record or enter a voice transcript first.');
      return;
    }
    // Navigate to new-complaint with state pre-filled
    navigate('/new-complaint', {
      state: {
        voiceTranscript: transcript,
        language: language.startsWith('te') ? 'te' : 'en'
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-navy-900 rounded-3xl p-8 text-white shadow-xl text-center space-y-3 relative overflow-hidden">
          <div className="inline-flex items-center gap-2 bg-rose-500/10 text-rose-300 border border-rose-500/30 px-3 py-1 rounded-full text-xs font-semibold">
            <Volume2 className="w-3.5 h-3.5" />
            Telugu & English Voice Grievance System
          </div>

          <h1 className="text-3xl font-black tracking-tight">
            వాయిస్ ద్వారా ఫిర్యాదు చేయండి <br />
            <span className="text-teal-400 text-xl font-bold">Voice-Enabled Public Complaint Reporting</span>
          </h1>

          <p className="text-xs text-slate-300 max-w-xl mx-auto">
            Speak naturally in Telugu or English. Our Complaint Understanding Agent (Agent 1) analyzes spoken language, detects urgency, and structures the official grievance.
          </p>

          {/* Language Toggle */}
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => { setLanguage('te-IN'); setIsRecording(false); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                language === 'te-IN'
                  ? 'bg-teal-500 text-navy-900 shadow-md'
                  : 'bg-navy-800 text-slate-300 hover:text-white'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              తెలుగు (Telugu)
            </button>
            <button
              type="button"
              onClick={() => { setLanguage('en-IN'); setIsRecording(false); }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                language === 'en-IN'
                  ? 'bg-teal-500 text-navy-900 shadow-md'
                  : 'bg-navy-800 text-slate-300 hover:text-white'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              English (Indian)
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Big Record Button & Waveform Area */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-6">
          <div className="relative inline-block">
            {isRecording && (
              <div className="absolute inset-0 rounded-full bg-rose-500/20 animate-ping" />
            )}
            <button
              type="button"
              onClick={toggleRecording}
              className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition transform hover:scale-105 ${
                isRecording 
                  ? 'bg-rose-600 text-white animate-pulse' 
                  : 'bg-navy-900 hover:bg-navy-800 text-teal-400'
              }`}
            >
              {isRecording ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>
          </div>

          <div>
            <p className="text-sm font-bold text-navy-900">
              {isRecording ? 'Listening... Speak clearly now' : 'Click microphone to begin voice reporting'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports continuous spoken input in {language === 'te-IN' ? 'Telugu (తెలుగు)' : 'English'}
            </p>
          </div>

          {/* Transcript Box */}
          <div className="text-left space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-navy-900">Live Voice Transcript:</span>
              <button
                type="button"
                onClick={() => setTranscript('')}
                className="text-slate-400 hover:text-rose-600 flex items-center gap-1 text-[11px]"
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>

            <textarea
              rows={4}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={language === 'te-IN' ? 'మీ సమస్యను ఇక్కడ మాట్లాడండి లేదా టైప్ చేయండి...' : 'Speak or type your public grievance here...'}
              className="w-full text-xs p-3.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:outline-none font-sans"
            />
          </div>

          {/* Demo Spoken Snippets */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Quick Demo Voice Samples:</span>
            <button
              type="button"
              onClick={handleSampleTelugu}
              className="text-[11px] bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold px-3 py-1.5 rounded-lg border border-teal-200 transition"
            >
              🗣️ తెలుగు: వీధి దీపాలు వెలగడం లేదు
            </button>
            <button
              type="button"
              onClick={handleSampleEnglish}
              className="text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold px-3 py-1.5 rounded-lg border border-blue-200 transition"
            >
              🗣️ English: Pipeline Burst
            </button>
          </div>

          {/* Action Button */}
          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={!transcript.trim()}
              onClick={handleProceedToSubmission}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-navy-900 font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-4 h-4" />
              Process with AI Understanding Agent
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceComplaintPage;
