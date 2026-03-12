/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { createEntry, getEntries, analyzeText, getInsights } from './api';

export default function App() {
  const [userId] = useState('123');
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [ambience, setAmbience] = useState('forest');
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const [insights, setInsights] = useState<any>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const data = await getEntries(userId);
      setEntries(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [userId]);

  const handleSave = async () => {
    if (!text.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await createEntry({ userId, ambience, text });
      setText('');
      setAnalysisResult(null);
      fetchEntries();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setAnalysisLoading(true);
    setError(null);
    try {
      const result = await analyzeText(text);
      setAnalysisResult(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const fetchInsights = async () => {
    setInsightsLoading(true);
    setError(null);
    try {
      const data = await getInsights(userId);
      setInsights(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setInsightsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-slate-800">AI-Assisted Journal</h1>
          <p className="text-slate-500 mt-2">Reflect on your nature sessions and get AI insights.</p>
        </header>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-4">New Journal Entry</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Ambience</label>
              <select 
                value={ambience} 
                onChange={e => setAmbience(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                <option value="forest">Forest</option>
                <option value="ocean">Ocean</option>
                <option value="mountain">Mountain</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Journal Text</label>
              <textarea 
                value={text} 
                onChange={e => setText(e.target.value)} 
                placeholder="How did you feel?"
                className="w-full p-3 border border-slate-300 rounded-lg h-32 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-y"
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleSave} 
                disabled={saving || !text.trim()}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {saving ? 'Saving...' : 'Save Entry'}
              </button>
              <button 
                onClick={handleAnalyze} 
                disabled={analysisLoading || !text.trim()}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {analysisLoading ? 'Analyzing...' : 'Analyze Text Only'}
              </button>
            </div>

            {analysisResult && (
              <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-2">Analysis Preview</h3>
                <p className="text-sm mb-1"><strong className="text-slate-700">Emotion:</strong> <span className="capitalize">{analysisResult.emotion}</span></p>
                <p className="text-sm mb-2"><strong className="text-slate-700">Summary:</strong> {analysisResult.summary}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <strong className="text-sm text-slate-700">Keywords:</strong>
                  {analysisResult.keywords?.map((kw: string, i: number) => (
                    <span key={i} className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full">{kw}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Your Insights</h2>
            <button 
              onClick={fetchInsights} 
              disabled={insightsLoading}
              className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-200 disabled:opacity-50 transition-colors"
            >
              {insightsLoading ? 'Loading...' : 'View Insights'}
            </button>
          </div>
          
          {insights && (
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-sm text-slate-500">Total Entries</div>
                <div className="text-2xl font-semibold text-slate-800">{insights.totalEntries}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-sm text-slate-500">Top Emotion</div>
                <div className="text-2xl font-semibold text-slate-800 capitalize">{insights.topEmotion || 'N/A'}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-sm text-slate-500">Favorite Ambience</div>
                <div className="text-2xl font-semibold text-slate-800 capitalize">{insights.mostUsedAmbience || 'N/A'}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-sm text-slate-500 mb-2">Recent Keywords</div>
                <div className="flex flex-wrap gap-1">
                  {insights.recentKeywords?.length > 0 
                    ? insights.recentKeywords.map((kw: string, i: number) => (
                        <span key={i} className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full">{kw}</span>
                      ))
                    : <span className="text-slate-400">N/A</span>}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-4">Previous Entries</h2>
          
          {loading ? (
            <div className="text-slate-500">Loading entries...</div>
          ) : entries.length === 0 ? (
            <div className="text-slate-500">No entries found. Start journaling!</div>
          ) : (
            <div className="space-y-6">
              {entries.map(entry => (
                <div key={entry._id} className="border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                  <div className="text-sm text-slate-500 mb-2">
                    {new Date(entry.createdAt).toLocaleString()} • Ambience: <strong className="capitalize text-slate-700">{entry.ambience}</strong>
                  </div>
                  <p className="text-slate-800 mb-3 whitespace-pre-wrap">{entry.text}</p>
                  
                  {entry.emotion && (
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm">
                      <div className="mb-1"><strong className="text-slate-700">Emotion:</strong> <span className="capitalize">{entry.emotion}</span></div>
                      <div className="mb-2"><strong className="text-slate-700">Summary:</strong> {entry.summary}</div>
                      <div className="flex flex-wrap gap-1">
                        {entry.keywords?.map((kw: string, i: number) => (
                          <span key={i} className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
