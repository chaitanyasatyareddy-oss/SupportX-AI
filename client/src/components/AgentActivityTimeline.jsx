import React from 'react';
import { Bot, CheckCircle, ArrowRight, ShieldCheck, Database, Zap, Cpu } from 'lucide-react';

export const AgentActivityTimeline = ({ agentPath = [], toolsCalled = [], confidence = 0.95 }) => {
  if (!agentPath || agentPath.length === 0) return null;

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 my-2 text-xs text-slate-300 space-y-2">
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/80">
        <div className="flex items-center space-x-1.5 text-indigo-400 font-semibold">
          <Cpu className="w-3.5 h-3.5" />
          <span>Multi-Agent Orchestration Trace</span>
        </div>
        <div className="flex items-center space-x-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] text-emerald-400 font-bold">
            {Math.round(confidence * 100)}% Factual Confidence
          </span>
        </div>
      </div>

      {/* Agents chain */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {agentPath.map((agent, i) => (
          <React.Fragment key={i}>
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-indigo-950/60 border border-indigo-800/60 text-[11px] text-indigo-200 font-medium">
              <Bot className="w-3 h-3 text-indigo-400" />
              <span>{agent}</span>
            </span>
            {i < agentPath.length - 1 && (
              <ArrowRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Tools called record */}
      {toolsCalled && toolsCalled.length > 0 && (
        <div className="pt-1 flex items-center space-x-2 text-[11px] text-slate-400">
          <Database className="w-3 h-3 text-amber-400" />
          <span>Real Database Tool Invoked:</span>
          {toolsCalled.map((t, idx) => (
            <code key={idx} className="bg-slate-900 px-1.5 py-0.5 rounded text-amber-300 font-mono text-[10px]">
              {t.toolName || 'tool'}()
            </code>
          ))}
        </div>
      )}
    </div>
  );
};
