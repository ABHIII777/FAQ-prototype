import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../utils/api';
import { useParams, Link } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { 
  Eye, MessageSquare, ChevronUp, ChevronDown, Award, Check, 
  CornerDownRight, Bookmark, ArrowLeft, Send, Copy, 
  Calendar, Edit3, MessageCircle, AlertCircle, HelpCircle
} from 'lucide-react';
import { marked } from 'marked';

// A single answer component that recursively renders replies
const AnswerNode: React.FC<{
  answer: any;
  allAnswers: any[];
  onVote: (id: string, type: 'up' | 'down') => void;
  onAccept: (id: string) => void;
  onReply: (parentAnswer: any) => void;
  onEdit: (answer: any) => void;
  faqAuthorId: string;
  currentUser: any;
  userSavedAnswers: string[];
}> = ({ answer, allAnswers, onVote, onAccept, onReply, onEdit, faqAuthorId, currentUser, userSavedAnswers }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const replies = allAnswers.filter(a => a.parentId === answer._id);
  const voteScore = answer.upvotes.length - answer.downvotes.length;
  
  const isUpvoted = currentUser && answer.upvotes.includes(currentUser.id);
  const isDownvoted = currentUser && answer.downvotes.includes(currentUser.id);
  
  const isLong = answer.description.length > 350;
  const showText = !isLong || isExpanded ? answer.description : `${answer.description.slice(0, 350)}...`;

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(answer._id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Safe HTML parser for markdown
  const parseMarkdown = (text: string) => {
    try {
      return { __html: marked.parse(text) };
    } catch {
      return { __html: text };
    }
  };

  // Try to extract code blocks from description to offer a quick copy button
  const codeBlocks: string[] = [];
  const codeRegex = /```[\s\S]*?```/g;
  let match;
  while ((match = codeRegex.exec(answer.description)) !== null) {
    codeBlocks.push(match[0].replace(/```[a-zA-Z]*\n|```/g, ''));
  }

  return (
    <div className="space-y-4 border-l-2 border-slate-100 dark:border-slate-805 pl-4 md:pl-6 ml-1 md:ml-3 pt-2">
      <div className={`p-4 rounded-2xl bg-white dark:bg-slate-900 border transition-all shadow-sm ${
        answer.isAccepted 
          ? 'border-emerald-500/30 dark:border-emerald-500/20 bg-emerald-50/10 dark:bg-emerald-950/5' 
          : 'border-slate-200/50 dark:border-slate-800/50'
      }`}>
        {/* Answer metadata and authors */}
        <div className="flex justify-between items-center text-xs text-slate-450 dark:text-slate-500 mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200">@{answer.author?.username}</span>
            <span className="bg-amber-500/10 text-amber-500 px-1 py-0.5 rounded text-[9px] font-bold">
              {answer.author?.reputation}
            </span>
            {answer.author?.badges.map((badge: string) => (
              <span key={badge} className="text-[9px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1 py-0.5 rounded">
                {badge}
              </span>
            ))}
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span>{new Date(answer.createdAt).toLocaleDateString()}</span>
            {answer.editHistory?.length > 0 && (
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded font-medium">
                edited
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {answer.isAccepted && (
              <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 px-2 py-0.5 rounded font-semibold text-[10px]">
                <Check className="w-3.5 h-3.5" />
                Accepted Answer
              </span>
            )}
            {currentUser && currentUser.id === faqAuthorId && (
              <button 
                onClick={() => onAccept(answer._id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold transition-all border ${
                  answer.isAccepted
                    ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30'
                    : 'bg-emerald-50 border-emerald-250 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/30 hover:bg-emerald-100'
                }`}
              >
                {answer.isAccepted ? 'Revoke Accepted' : 'Accept Answer'}
              </button>
            )}
          </div>
        </div>

        {/* Answer Content */}
        <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          <div dangerouslySetInnerHTML={parseMarkdown(showText)} />
        </div>

        {/* Show More / Show Less for long answers */}
        {isLong && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold mt-2 focus:outline-none"
          >
            {isExpanded ? 'Show Less' : 'Show Full Answer'}
          </button>
        )}

        {/* Code block copy section */}
        {codeBlocks.length > 0 && (
          <div className="mt-3 flex gap-2 flex-wrap">
            {codeBlocks.map((code, index) => (
              <button
                key={index}
                onClick={() => copyToClipboard(code)}
                className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-700/50 hover:text-indigo-600 px-2.5 py-1.5 rounded-lg border border-slate-200/20 dark:border-slate-800 flex items-center gap-1 transition-all"
              >
                {copiedCode === answer._id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>Copy Code Block {codeBlocks.length > 1 ? `#${index + 1}` : ''}</span>
              </button>
            ))}
          </div>
        )}

        {/* Voting & Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/50 mt-4 pt-3 text-xs">
          <div className="flex items-center gap-4 text-slate-500">
            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-850 p-1 rounded-lg">
              <button 
                onClick={() => onVote(answer._id, 'up')}
                className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-750 transition-colors ${
                  isUpvoted ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                }`}
              >
                <ChevronUp className="w-4.5 h-4.5" />
              </button>
              <span className="font-bold text-[11px] px-1 text-slate-700 dark:text-slate-300">
                {voteScore}
              </span>
              <button 
                onClick={() => onVote(answer._id, 'down')}
                className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-750 transition-colors ${
                  isDownvoted ? 'text-indigo-650 dark:text-indigo-400' : 'text-slate-400'
                }`}
              >
                <ChevronDown className="w-4.5 h-4.5" />
              </button>
            </div>

            {currentUser && (
              <button 
                onClick={() => onReply(answer)}
                className="flex items-center gap-1.5 hover:text-indigo-500 font-semibold px-2 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Reply
              </button>
            )}

            {currentUser && currentUser.id === answer.author?._id && (
              <button 
                onClick={() => onEdit(answer)}
                className="flex items-center gap-1.5 hover:text-indigo-500 font-semibold px-2 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 transition-all"
              >
                <Edit3 className="w-4 h-4" />
                Edit
              </button>
            )}
          </div>
        </div>
      </div>

      {/* RECURSIVE REPLIES */}
      {replies.length > 0 && (
        <div className="space-y-4">
          {replies.map(reply => (
            <AnswerNode
              key={reply._id}
              answer={reply}
              allAnswers={allAnswers}
              onVote={onVote}
              onAccept={onAccept}
              onReply={onReply}
              onEdit={onEdit}
              faqAuthorId={faqAuthorId}
              currentUser={currentUser}
              userSavedAnswers={userSavedAnswers}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const FaqDetailComponent: React.FC = () => {
  const { faqId } = useParams({ from: '/faq/$faqId' }) as any;
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Local state
  const [descriptionInput, setDescriptionInput] = useState('');
  const [activeFormTab, setActiveFormTab] = useState<'write' | 'preview'>('write');
  const [replyToParent, setReplyToParent] = useState<any | null>(null);
  
  // Edit mode
  const [editingAnswer, setEditingAnswer] = useState<any | null>(null);

  // Fetch FAQ Details
  const { data: faq = null, isLoading: isFaqLoading, error: faqError } = useQuery({
    queryKey: ['faq', faqId],
    queryFn: () => apiRequest(`/faqs/${faqId}`),
  });

  // Fetch answers
  const { data: answers = [] } = useQuery({
    queryKey: ['answers', faqId],
    queryFn: () => apiRequest(`/faqs/${faqId}/answers`),
  });

  // Fetch User saved details
  const { data: savedFaqs = [] } = useQuery({
    queryKey: ['savedFaqs'],
    queryFn: () => apiRequest('/users/saved'),
    enabled: !!user,
  });

  const isBookmarked = savedFaqs.some((f: any) => f._id === faqId || f === faqId);

  // FAQ Vote mutation
  const faqVoteMutation = useMutation({
    mutationFn: (type: 'up' | 'down') => 
      apiRequest(`/faqs/${faqId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', faqId] });
    }
  });

  // FAQ Bookmark mutation
  const bookmarkMutation = useMutation({
    mutationFn: () => apiRequest(`/users/save/${faqId}`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedFaqs'] });
    }
  });

  // Answer Submit mutation
  const submitAnswerMutation = useMutation({
    mutationFn: (data: any) => apiRequest(`/faqs/${faqId}/answers`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      setDescriptionInput('');
      setReplyToParent(null);
      queryClient.invalidateQueries({ queryKey: ['answers', faqId] });
      queryClient.invalidateQueries({ queryKey: ['faq', faqId] });
    }
  });

  // Edit Answer mutation
  const editAnswerMutation = useMutation({
    mutationFn: ({ id, description }: { id: string; description: string }) => 
      apiRequest(`/answers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ description }),
      }),
    onSuccess: () => {
      setEditingAnswer(null);
      setDescriptionInput('');
      queryClient.invalidateQueries({ queryKey: ['answers', faqId] });
    }
  });

  // Answer Vote mutation
  const answerVoteMutation = useMutation({
    mutationFn: ({ id, type }: { id: string; type: 'up' | 'down' }) => 
      apiRequest(`/answers/${id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['answers', faqId] });
    }
  });

  // Answer Accept mutation
  const acceptAnswerMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/answers/${id}/accept`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq', faqId] });
      queryClient.invalidateQueries({ queryKey: ['answers', faqId] });
    }
  });

  if (isFaqLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 p-6 rounded-2xl h-48"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3 mt-12"></div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 p-6 rounded-2xl h-24"></div>
      </div>
    );
  }

  if (faqError || !faq) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border text-center max-w-lg mx-auto">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold">Error loading FAQ</h3>
        <p className="text-slate-500 text-sm mt-1">This question might have been deleted, or there was a system error loading it.</p>
        <Link to="/" className="mt-4 text-xs font-semibold text-indigo-500 hover:underline block">
          Go back to homepage
        </Link>
      </div>
    );
  }

  const voteScore = faq.upvotes.length - faq.downvotes.length;
  const isUpvoted = user && faq.upvotes.includes(user.id);
  const isDownvoted = user && faq.downvotes.includes(user.id);

  // Top-level answers (where parentId is null or missing)
  const rootAnswers = answers.filter((a: any) => !a.parentId);

  const handleFaqVote = (type: 'up' | 'down') => {
    if (!user) {
      alert('Please log in to vote on this FAQ!');
      return;
    }
    faqVoteMutation.mutate(type);
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to contribute answers!');
      return;
    }
    if (descriptionInput.length < 5) {
      alert('Answer description must be at least 5 characters long.');
      return;
    }

    if (editingAnswer) {
      editAnswerMutation.mutate({ id: editingAnswer._id, description: descriptionInput });
    } else {
      submitAnswerMutation.mutate({
        description: descriptionInput,
        parentId: replyToParent?._id,
      });
    }
  };

  const parseMarkdown = (text: string) => {
    try {
      return { __html: marked.parse(text) };
    } catch {
      return { __html: text };
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* LEFT 3 COLS: FAQ DETAILS & ANSWERS FEED */}
      <div className="lg:col-span-3 space-y-6">
        <Link 
          to="/"
          className="flex items-center gap-1 text-xs font-bold text-indigo-500 hover:text-indigo-600"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Feed</span>
        </Link>

        {/* FAQ DETAILS PANEL */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex gap-4">
            {/* Votes box */}
            <div className="flex flex-col items-center gap-1 self-start pt-1">
              <button 
                onClick={() => handleFaqVote('up')}
                className={`p-1.5 rounded-lg transition-all ${
                  isUpvoted 
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-805 text-slate-400'
                }`}
              >
                <ChevronUp className="w-5.5 h-5.5" />
              </button>
              <span className="font-bold text-sm select-none text-slate-700 dark:text-slate-300">
                {voteScore}
              </span>
              <button 
                onClick={() => handleFaqVote('down')}
                className={`p-1.5 rounded-lg transition-all ${
                  isDownvoted 
                    ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-805 text-slate-400'
                }`}
              >
                <ChevronDown className="w-5.5 h-5.5" />
              </button>
            </div>

            {/* Core Info */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2 text-xs flex-wrap">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                  {faq.subject}
                </span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500 dark:text-slate-450">{faq.category}</span>
                <span className="text-slate-400">•</span>
                <span className={`capitalize font-medium ${
                  faq.difficulty === 'beginner' ? 'text-emerald-500' :
                  faq.difficulty === 'intermediate' ? 'text-amber-500' : 'text-rose-500'
                }`}>
                  {faq.difficulty}
                </span>
              </div>

              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {faq.title}
              </h1>

              <div className="prose dark:prose-invert max-w-none text-sm md:text-base leading-relaxed text-slate-800 dark:text-slate-200 border-t border-slate-100 dark:border-slate-850 pt-4">
                <div dangerouslySetInnerHTML={parseMarkdown(faq.description)} />
              </div>

              {faq.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {faq.tags.map((tag: string) => (
                    <span 
                      key={tag}
                      className="text-xs bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-lg border border-slate-200/20 dark:border-slate-850"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Author/Date Banner */}
          <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-850/80 pt-4 text-xs text-slate-500 dark:text-slate-450 flex-wrap gap-2">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4 text-slate-400" />
                {faq.views} views
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-slate-400" />
                Asked {new Date(faq.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Asked by</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">@{faq.author?.username}</span>
              <span className="bg-amber-500/10 text-amber-500 px-1 py-0.5 rounded text-[9px] font-bold flex items-center gap-0.5">
                <Award className="w-3 h-3" />
                {faq.author?.reputation}
              </span>
            </div>
          </div>
        </article>

        {/* ANSWERS CONTAINER */}
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-slate-250/20 pb-2">
            <h2 className="text-base font-bold flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-indigo-500" />
              Community Solutions ({answers.length})
            </h2>
          </div>

          {rootAnswers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-8 text-center shadow-sm">
              <HelpCircle className="w-10 h-10 text-slate-350 mx-auto mb-3" />
              <p className="text-sm font-semibold">No answers yet</p>
              <p className="text-xs text-slate-500 mt-0.5">Be the first to help this peer out!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {rootAnswers.map((ans: any) => (
                <AnswerNode
                  key={ans._id}
                  answer={ans}
                  allAnswers={answers}
                  onVote={(id, type) => answerVoteMutation.mutate({ id, type })}
                  onAccept={(id) => acceptAnswerMutation.mutate(id)}
                  onReply={(parent) => {
                    setEditingAnswer(null);
                    setReplyToParent(parent);
                    // scroll to editor
                    document.getElementById('answer-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onEdit={(ans) => {
                    setReplyToParent(null);
                    setEditingAnswer(ans);
                    setDescriptionInput(ans.description);
                    document.getElementById('answer-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  faqAuthorId={faq.author?._id || faq.author}
                  currentUser={user}
                  userSavedAnswers={[]}
                />
              ))}
            </div>
          )}
        </div>

        {/* WRITE SOLUTION / REPLY FORM */}
        <div 
          id="answer-form" 
          className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-6 shadow-sm space-y-4"
        >
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              <Edit3 className="w-4.5 h-4.5 text-indigo-600" />
              {editingAnswer 
                ? `Edit your answer` 
                : replyToParent 
                  ? `Reply to @${replyToParent.author?.username}` 
                  : `Your Contribution`}
            </h3>

            <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveFormTab('write')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activeFormTab === 'write' 
                    ? 'bg-white dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 font-bold' 
                    : 'text-slate-500'
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab('preview')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activeFormTab === 'preview' 
                    ? 'bg-white dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 font-bold' 
                    : 'text-slate-500'
                }`}
              >
                Preview
              </button>
            </div>
          </div>

          {replyToParent && (
            <div className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs p-3 rounded-xl flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CornerDownRight className="w-4 h-4 shrink-0" />
                <span className="truncate">Replying to: <strong>@{replyToParent.author?.username}</strong> - "{replyToParent.description.slice(0, 50)}..."</span>
              </div>
              <button 
                onClick={() => setReplyToParent(null)}
                className="text-indigo-500 hover:text-indigo-600 hover:underline font-bold"
              >
                Cancel
              </button>
            </div>
          )}

          {editingAnswer && (
            <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 text-amber-700 dark:text-amber-300 text-xs p-3 rounded-xl flex justify-between items-center">
              <span>Modifying your original answer published on {new Date(editingAnswer.createdAt).toLocaleDateString()}.</span>
              <button 
                onClick={() => {
                  setEditingAnswer(null);
                  setDescriptionInput('');
                }}
                className="text-amber-500 hover:text-amber-600 hover:underline font-bold"
              >
                Cancel Edit
              </button>
            </div>
          )}

          {activeFormTab === 'write' ? (
            <textarea
              rows={6}
              placeholder="Suggest a detailed solution. Support markdown formatting like code blocks and headers..."
              value={descriptionInput}
              onChange={(e) => setDescriptionInput(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-205/50 dark:border-slate-805 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-mono resize-y"
            />
          ) : (
            <div 
              className="prose dark:prose-invert max-w-none bg-slate-50 dark:bg-slate-850 border border-slate-200/50 dark:border-slate-805 rounded-xl px-4 py-3 text-sm min-h-[140px]"
              dangerouslySetInnerHTML={{ __html: marked.parse(descriptionInput || '*No description entered yet.*') }}
            />
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={handleAnswerSubmit}
              disabled={submitAnswerMutation.isPending || editAnswerMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-97 disabled:bg-slate-400 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{editingAnswer ? 'Save Changes' : replyToParent ? 'Post Reply' : 'Submit Answer'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: BOOKMARK & GENERAL INFORMATION */}
      <aside className="lg:col-span-1 space-y-6">
        <button 
          onClick={() => {
            if (!user) {
              alert('Please log in to save this FAQ!');
              return;
            }
            bookmarkMutation.mutate();
          }}
          className={`w-full py-3.5 rounded-2xl border font-bold text-sm transition-all flex items-center justify-center gap-2 ${
            isBookmarked 
              ? 'bg-rose-50 border-rose-200 text-rose-500 dark:bg-rose-950/20 dark:border-rose-900/30 shadow' 
              : 'bg-white hover:bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200/50 dark:border-slate-800/50 shadow-sm'
          }`}
        >
          <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-rose-500 text-rose-500' : ''}`} />
          <span>{isBookmarked ? 'Question Saved' : 'Save Question'}</span>
        </button>

        {/* TOPIC STATISTICS */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Discussion Stats
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center text-slate-500 dark:text-slate-450">
              <span>Status</span>
              <span className={`font-semibold ${faq.acceptedAnswer ? 'text-emerald-500' : 'text-slate-600'}`}>
                {faq.acceptedAnswer ? 'Solved' : 'Open'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-500 dark:text-slate-450">
              <span>Answers</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{answers.length}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500 dark:text-slate-450">
              <span>Views</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{faq.views}</span>
            </div>
            <div className="flex justify-between items-center text-slate-500 dark:text-slate-450">
              <span>Difficulty</span>
              <span className="font-semibold capitalize text-slate-850 dark:text-slate-200">{faq.difficulty}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
export default FaqDetailComponent;
