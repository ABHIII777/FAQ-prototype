import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../utils/api';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, Edit3, Eye, AlertCircle, 
  Terminal, Sparkles, CheckCircle
} from 'lucide-react';
import { marked } from 'marked';

export const AskComponent: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      alert('You must be logged in to ask a question!');
      navigate({ to: '/feed' });
    }
  }, [user]);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('React Ecosystem');
  const [category, setCategory] = useState('React');
  const [difficulty, setDifficulty] = useState('beginner');
  const [tagsInput, setTagsInput] = useState('');
  
  // UX State
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [similarQuestions, setSimilarQuestions] = useState<any[]>([]);
  const [draftLoaded, setDraftLoaded] = useState(false);

  // AI assistant state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompts, setAiPrompts] = useState({
    subjectDetails: '',
    errorMessage: '',
    attemptedFixes: '',
  });

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedTitle = localStorage.getItem('faq_draft_title');
    const savedDesc = localStorage.getItem('faq_draft_description');
    const savedSubject = localStorage.getItem('faq_draft_subject');
    const savedCategory = localStorage.getItem('faq_draft_category');

    if (savedTitle) setTitle(savedTitle);
    if (savedDesc) setDescription(savedDesc);
    if (savedSubject) setSubject(savedSubject);
    if (savedCategory) setCategory(savedCategory);

    if (savedTitle || savedDesc) {
      setDraftLoaded(true);
      setTimeout(() => setDraftLoaded(false), 3000);
    }
  }, []);

  // Autosave draft on change
  useEffect(() => {
    if (title) localStorage.setItem('faq_draft_title', title);
    if (description) localStorage.setItem('faq_draft_description', description);
    localStorage.setItem('faq_draft_subject', subject);
    localStorage.setItem('faq_draft_category', category);
  }, [title, description, subject, category]);

  // Debounced duplicate checker
  useEffect(() => {
    const checkDuplicates = async () => {
      if (title.trim().length >= 4) {
        try {
          const results = await apiRequest('/faqs/check-duplicate', {
            method: 'POST',
            body: JSON.stringify({ title }),
          });
          setSimilarQuestions(results);
        } catch (err) {
          console.error(err);
        }
      } else {
        setSimilarQuestions([]);
      }
    };

    const timer = setTimeout(checkDuplicates, 500);
    return () => clearTimeout(timer);
  }, [title]);

  // Create FAQ Mutation
  const createFaqMutation = useMutation({
    mutationFn: (newFaq: any) => apiRequest('/faqs', {
      method: 'POST',
      body: JSON.stringify(newFaq),
    }),
    onSuccess: (data) => {
      // Clear draft
      localStorage.removeItem('faq_draft_title');
      localStorage.removeItem('faq_draft_description');
      
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      queryClient.invalidateQueries({ queryKey: ['filterMetadata'] });
      navigate({ to: `/faq/${data._id}` });
    },
  });

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.length < 5 || description.length < 10) {
      return;
    }

    // AI Clarifier check:
    // If the description is too short (e.g. < 60 chars) or lacks error detail/code block indicators,
    // trigger the AI assistant modal to help the developer formulate a better question.
    const isVague = description.length < 80 || 
                    (!description.includes('```') && 
                     !description.toLowerCase().includes('error') && 
                     !description.toLowerCase().includes('tried') &&
                     !description.toLowerCase().includes('fix'));

    if (isVague) {
      setShowAiModal(true);
    } else {
      submitQuestion();
    }
  };

  const submitQuestion = (updatedDescription?: string) => {
    const finalDesc = updatedDescription || description;
    const tagsArray = tagsInput
      .split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0);

    createFaqMutation.mutate({
      title,
      description: finalDesc,
      subject,
      category,
      difficulty,
      tags: tagsArray,
    });
  };

  const handleAiRefinement = () => {
    // Construct refined description with markdown sections
    let refinedDescription = description;
    
    if (aiPrompts.subjectDetails || aiPrompts.errorMessage || aiPrompts.attemptedFixes) {
      refinedDescription += '\n\n---\n\n### 💡 Additional Context (AI Assisted)';
      
      if (aiPrompts.subjectDetails) {
        refinedDescription += `\n\n**Subject / Framework Details:**\n${aiPrompts.subjectDetails}`;
      }
      if (aiPrompts.errorMessage) {
        refinedDescription += `\n\n**Error Logs / Error Message:**\n\`\`\`\n${aiPrompts.errorMessage}\n\`\`\``;
      }
      if (aiPrompts.attemptedFixes) {
        refinedDescription += `\n\n**What I have tried already:**\n${aiPrompts.attemptedFixes}`;
      }
    }

    setShowAiModal(false);
    setDescription(refinedDescription);
    submitQuestion(refinedDescription);
  };

  // Safe HTML parser for live preview
  const getMarkdownPreview = () => {
    try {
      return { __html: marked.parse(description || '*No description entered yet. Support markdown formatting like code blocks.*') };
    } catch {
      return { __html: description };
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* HEADER ROW */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate({ to: '/feed' })}
          className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ask a Web Dev Question</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Share your question with the community. Be descriptive to get high-quality peer solutions.</p>
        </div>
      </div>

      {draftLoaded && (
        <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/20 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>Draft restored from your last session! Your draft is auto-saved locally.</span>
        </div>
      )}

      {/* FORM BODY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* EDITOR (Left 2 cols) */}
        <form onSubmit={handlePostSubmit} className="lg:col-span-2 space-y-5 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-6 rounded-2xl shadow-sm">
          {/* Title */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">Title</label>
              <span className="text-[10px] text-slate-400">
                {title.length} / min 5 characters
              </span>
            </div>
            <input
              type="text"
              required
              placeholder="e.g. Why does my NestJS service return undefined when injected?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-805 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Categorization Rows */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-805 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="React Ecosystem">React Ecosystem</option>
                <option value="Frontend (UI/UX)">Frontend (UI/UX)</option>
                <option value="Backend & APIs">Backend & APIs</option>
                <option value="DevOps & Tooling">DevOps & Tooling</option>
                <option value="Databases">Databases</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">Category</label>
              <input
                type="text"
                required
                placeholder="e.g. React, NestJS, MongoDB"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-805 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-805 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className={`px-3 py-1 rounded-md flex items-center gap-1.5 transition-all ${
                    activeTab === 'edit' 
                      ? 'bg-white dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 font-bold' 
                      : 'text-slate-500 dark:text-slate-450'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1 rounded-md flex items-center gap-1.5 transition-all ${
                    activeTab === 'preview' 
                      ? 'bg-white dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 font-bold' 
                      : 'text-slate-500 dark:text-slate-450'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
              </div>
              <span className="text-[10px] text-slate-450 dark:text-slate-500">
                {description.length} / min 10 characters
              </span>
            </div>

            {activeTab === 'edit' ? (
              <textarea
                required
                rows={10}
                placeholder="Provide details about your problem. You can paste code blocks using ```js ... ``` and format with Markdown."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-805 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-mono resize-y"
              />
            ) : (
              <div 
                className="prose dark:prose-invert max-w-none bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-805 rounded-xl px-4 py-3 text-sm min-h-[220px]"
                dangerouslySetInnerHTML={getMarkdownPreview()}
              />
            )}
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="e.g. hooks, authentication, state"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-855 border border-slate-200 dark:border-slate-805 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={createFaqMutation.isPending}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-99 disabled:bg-slate-400 transition-all text-sm"
          >
            {createFaqMutation.isPending ? 'Publishing question...' : 'Post FAQ to Web Dev Hub'}
          </button>
        </form>

        {/* SIDEBAR (Right 1 col): Duplicate question warnings */}
        <aside className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-5 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-semibold text-sm flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4.5 h-4.5" />
              Similar Questions
            </h3>
            
            {title.trim().length < 4 ? (
              <p className="text-xs text-slate-450 dark:text-slate-500">
                Start typing your title, and we will perform real-time duplicate checks to see if an answer is already available!
              </p>
            ) : similarQuestions.length === 0 ? (
              <div className="text-xs text-emerald-500 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" />
                <span>Looks unique! No duplicates detected yet.</span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs text-amber-500 flex items-start gap-1.5 bg-amber-500/5 p-2 rounded-lg border border-amber-500/10">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>Your question might have already been asked! Check these out before posting:</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {similarQuestions.map((faq: any) => (
                    <a
                      key={faq._id}
                      href={`/faq/${faq._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block py-2 text-xs font-medium hover:text-indigo-500 truncate"
                    >
                      {faq.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-indigo-50/40 p-5 rounded-2xl space-y-3 text-xs leading-relaxed">
            <h4 className="font-bold text-indigo-600 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-indigo-600" />
              Markdown Help
            </h4>
            <div className="space-y-1 text-[11px] font-mono bg-indigo-100/30 p-3 rounded-lg text-indigo-900">
              <p># Heading 1</p>
              <p>**bold text**</p>
              <p>*italic text*</p>
              <p>- list item</p>
              <p>`inline code`</p>
              <p>```javascript<br/>console.log("code block");<br/>```</p>
            </div>
          </div>
        </aside>
      </div>

      {/* AI CLARIFICATION ASSISTANT MODAL */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowAiModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650"
            >
              ✕
            </button>
            
            <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-650 dark:text-indigo-400 mb-2">
              <Sparkles className="w-5.5 h-5.5 text-indigo-600 dark:text-indigo-450 animate-bounce" />
              AI Question Assistant
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 leading-relaxed">
              Your question description looks slightly vague. Vague questions often take longer to get answered. Let's make it clearer before posting! Fill in any details below to append them automatically:
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  1. Which Subject/Language/Framework version are you running?
                </label>
                <input
                  type="text"
                  placeholder="e.g. NestJS v10, Express, MongoDB v6.0"
                  value={aiPrompts.subjectDetails}
                  onChange={(e) => setAiPrompts({ ...aiPrompts, subjectDetails: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  2. What is the exact error log or crash details? (if any)
                </label>
                <textarea
                  rows={3}
                  placeholder="Paste terminal log or stack traces here..."
                  value={aiPrompts.errorMessage}
                  onChange={(e) => setAiPrompts({ ...aiPrompts, errorMessage: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  3. What have you tried so far to resolve it?
                </label>
                <input
                  type="text"
                  placeholder="e.g. Restarted docker container, re-configured JWT Strategy secret..."
                  value={aiPrompts.attemptedFixes}
                  onChange={(e) => setAiPrompts({ ...aiPrompts, attemptedFixes: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-6">
                <button
                  onClick={() => {
                    setShowAiModal(false);
                    submitQuestion(); // Submit original question anyway
                  }}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-655 dark:text-slate-300 text-xs font-medium rounded-xl transition-all"
                >
                  Post Original Question
                </button>
                <button
                  onClick={handleAiRefinement}
                  className="flex-1 py-2 bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 transition-all flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Add details & Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AskComponent;
