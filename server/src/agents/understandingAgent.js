import { callGeminiOrFallback } from './geminiClient.js';
import { AgentLog } from '../models/AgentLog.js';

export async function runComplaintUnderstandingAgent({ title, description, rawVoiceTranscript, language, complaintId }) {
  const startTime = Date.now();
  const agentName = 'Complaint Understanding Agent';
  const goal = 'Analyze citizen complaint in English/Telugu, structure the grievance, identify urgency, and verify completeness';

  const systemPrompt = `You are the Complaint Understanding Agent in PrajaVaani PRO (AI-Powered Municipal Grievance Platform).
Your job is to understand citizen complaints in English and Telugu (including transliterated Telugu).
Identify the core issue, categorize it, detect urgency/priority, generate a concise professional summary, and list any missing details.
Always respond in JSON with keys:
{
  "detectedLanguage": "en" | "te" | "mixed",
  "normalizedIssueTitle": "Concise professional title",
  "structuredSummary": "Detailed clear grievance summary",
  "category": "Potholes & Roads" | "Garbage & Waste" | "Water Leakage / Drainage" | "Street Lights & Electricity" | "Public Health Hazard" | "Stray Animals" | "Park Maintenance" | "Other",
  "urgency": "Low" | "Medium" | "High" | "Emergency",
  "urgencyReason": "Why this urgency was assigned",
  "detectedIssues": ["issue 1", "issue 2"],
  "followUpQuestions": ["Clarifying question if any critical detail missing"]
}`;

  const userPrompt = `Input Title: ${title}
Input Description: ${description}
Voice Transcript: ${rawVoiceTranscript || 'None'}
Specified Language: ${language || 'en'}`;

  const fallbackFn = async () => {
    const text = `${title} ${description} ${rawVoiceTranscript || ''}`.toLowerCase();
    
    // Check Telugu characters or common words
    const isTelugu = /[\u0C00-\u0C7F]/.test(text) || text.includes('guntalu') || text.includes('neellu') || text.includes('chetha');
    
    let category = 'Other';
    let urgency = 'Medium';
    let urgencyReason = 'Standard municipal maintenance request.';
    const detectedIssues = [];
    const followUpQuestions = [];

    if (text.includes('pothole') || text.includes('road') || text.includes('crater') || text.includes('tar') || text.includes('గుంత') || text.includes('రోడ్డు')) {
      category = 'Potholes & Roads';
      detectedIssues.push('Road surface damage / deep pothole');
      if (text.includes('accident') || text.includes('bike') || text.includes('deep') || text.includes('danger')) {
        urgency = 'High';
        urgencyReason = 'Pothole poses imminent vehicle accident or pedestrian hazard.';
      }
    } else if (text.includes('garbage') || text.includes('trash') || text.includes('dump') || text.includes('waste') || text.includes('smell') || text.includes('చెత్త') || text.includes('మురికి')) {
      category = 'Garbage & Waste';
      detectedIssues.push('Accumulation of solid municipal waste');
      if (text.includes('hospital') || text.includes('school') || text.includes('disease') || text.includes('mosquitos')) {
        urgency = 'High';
        urgencyReason = 'Biohazard and vector-borne disease outbreak risk near populated sector.';
      }
    } else if (text.includes('water') || text.includes('leak') || text.includes('pipe') || text.includes('drain') || text.includes('sewage') || text.includes('నీరు') || text.includes('కాలువ')) {
      category = 'Water Leakage / Drainage';
      detectedIssues.push('Water pipeline burst or overflowing drainage');
      if (text.includes('overflow') || text.includes('drinking water') || text.includes('contamination')) {
        urgency = 'Emergency';
        urgencyReason = 'Potential contamination of potable water network or major flooding.';
      }
    } else if (text.includes('light') || text.includes('dark') || text.includes('electric') || text.includes('wire') || text.includes('pole') || text.includes('కరెంట్') || text.includes('లైట్')) {
      category = 'Street Lights & Electricity';
      detectedIssues.push('Non-functioning street luminaire or dangling electric cable');
      if (text.includes('spark') || text.includes('live wire') || text.includes('shock')) {
        urgency = 'Emergency';
        urgencyReason = 'Exposed live electrical conductor poses electrocution hazard.';
      }
    } else if (text.includes('dog') || text.includes('bite') || text.includes('animal') || text.includes('కుక్కలు')) {
      category = 'Stray Animals';
      detectedIssues.push('Stray animal nuisance/rabies hazard');
    }

    if (!text.includes('street') && !text.includes('road') && !text.includes('near') && !text.includes('colony')) {
      followUpQuestions.push('Could you provide a specific street name, door number, or prominent landmark?');
    }

    return {
      detectedLanguage: isTelugu ? 'te' : 'en',
      normalizedIssueTitle: title.length > 5 ? title : `Public Grievance: ${category}`,
      structuredSummary: `Citizen reported: ${description}. Problem classified under ${category}. Priority evaluated as ${urgency} based on safety risk factors.`,
      category,
      urgency,
      urgencyReason,
      detectedIssues: detectedIssues.length ? detectedIssues : ['Public infrastructure defect'],
      followUpQuestions
    };
  };

  const output = await callGeminiOrFallback({ systemPrompt, userPrompt, fallbackFn });
  const durationMs = Date.now() - startTime;

  // Log execution
  await AgentLog.create({
    complaintId: complaintId || null,
    agentName,
    goal,
    toolName: 'nlp_understanding_engine',
    inputs: { title, description, language },
    outputs: output,
    status: 'completed',
    durationMs,
  });

  return output;
}
