import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../utils/api';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useAuth } from '../context/AuthContext';
import { 
  Eye, MessageSquare, ChevronUp, ChevronDown, Plus, Filter, 
  Search, RefreshCw, Hash, Award, HelpCircle, ArrowRight, Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const IndexComponent: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  // Get search params from TanStack Router
  const searchParams = useSearch({ from: '/feed' }) as any;
  const activeSubject = searchParams.subject || '';
  const activeCategory = searchParams.category || '';
  const activeTag = searchParams.tag || '';
  const activeSearch = searchParams.search || '';

  // Local state
  const [sortBy, setSortBy] = useState<'newest' | 'trending' | 'unanswered' | 'views'>('newest');
  const [searchInput, setSearchInput] = useState(activeSearch);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [limit, setLimit] = useState(10);
  const skip = 0;

  // Fetch filter metadata
  const { data: metadata = { subjects: [], categories: [], tags: [] } } = useQuery({
    queryKey: ['filterMetadata'],
    queryFn: () => apiRequest('/faqs/metadata'),
  });

  // Fetch FAQs list
  const { data: faqs = [], isLoading, isRefetching } = useQuery({
    queryKey: ['faqs', activeSubject, activeCategory, activeTag, activeSearch, sortBy, limit, skip],
    queryFn: () => {
      const params = new URLSearchParams();
      if (activeSubject) params.set('subject', activeSubject);
      if (activeCategory) params.set('category', activeCategory);
      if (activeTag) params.set('tag', activeTag);
      if (activeSearch) params.set('search', activeSearch);
      params.set('sort', sortBy);
      params.set('limit', String(limit));
      params.set('skip', String(skip));
      return apiRequest(`/faqs?${params.toString()}`);
    },
  });

  // Fetch leaderboard users
  const { data: leaderboard = [] } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => apiRequest('/users/leaderboard?limit=5'),
  });

  // Vote mutation
  const voteMutation = useMutation({
    mutationFn: ({ faqId, type }: { faqId: string; type: 'up' | 'down' }) => 
      apiRequest(`/faqs/${faqId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    }
  });

  // Real-time duplicate check for search autocompletion
  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput(val);

    if (val.trim().length > 2) {
      try {
        const results = await apiRequest('/faqs/check-duplicate', {
          method: 'POST',
          body: JSON.stringify({ title: val }),
        });
        setAutocompleteSuggestions(results);
        setShowSuggestions(true);
      } catch (err) {
        console.error('Failed to get autocomplete suggestions', err);
      }
    } else {
      setAutocompleteSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: '/feed',
      search: {
        ...searchParams,
        search: searchInput,
      }
    });
    setShowSuggestions(false);
  };

  const clearFilters = () => {
    setSearchInput('');
    navigate({
      to: '/feed',
      search: {}
    });
  };

  const selectFilter = (type: 'subject' | 'category' | 'tag', value: string) => {
    navigate({
      to: '/feed',
      search: {
        ...searchParams,
        [type]: value === searchParams[type] ? undefined : value, // Toggle filters
      }
    });
  };

  const handleVote = (faqId: string, type: 'up' | 'down', e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please log in to upvote FAQs.');
      return;
    }
    voteMutation.mutate({ faqId, type });
  };

  const loadMore = () => {
    setLimit(prev => prev + 10);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* LEFT SIDEBAR: CATEGORIES & FILTER TREE */}
      <aside className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-500" />
            Subjects
          </h2>
          <div className="space-y-1">
            {metadata.subjects.length === 0 ? (
              <div className="text-xs text-slate-450 dark:text-slate-500">No subjects listed yet</div>
            ) : (
              metadata.subjects.map((sub: string) => (
                <button
                  key={sub}
                  onClick={() => selectFilter('subject', sub)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all ${
                    activeSubject === sub 
                      ? 'bg-indigo-50 text-indigo-600 font-semibold dark:bg-indigo-950/30 dark:text-indigo-400' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span className="truncate">{sub}</span>
                  {activeSubject === sub && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>}
                </button>
              ))
            )}
          </div>

          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-6 mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            Categories
          </h2>
          <div className="space-y-1">
            {metadata.categories.length === 0 ? (
              <div className="text-xs text-slate-450 dark:text-slate-500">No categories listed yet</div>
            ) : (
              metadata.categories.map((cat: string) => (
                <button
                  key={cat}
                  onClick={() => selectFilter('category', cat)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all ${
                    activeCategory === cat 
                      ? 'bg-indigo-50 text-indigo-600 font-semibold dark:bg-indigo-950/30 dark:text-indigo-400' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  {activeCategory === cat && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>}
                </button>
              ))
            )}
          </div>
        </div>

        {/* TRENDING TAGS */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-2">
            <Hash className="w-4 h-4 text-indigo-500" />
            Popular Tags
          </h2>
          <div className="flex flex-wrap gap-2">
            {metadata.tags.length === 0 ? (
              <div className="text-xs text-slate-450 dark:text-slate-500">No tags yet</div>
            ) : (
              metadata.tags.map((tag: string) => (
                <button
                  key={tag}
                  onClick={() => selectFilter('tag', tag)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                    activeTag === tag
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300 border-slate-200/50 dark:border-slate-800/50'
                  }`}
                >
                  #{tag}
                </button>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* CENTER: FEED & SORTING */}
      <section className="lg:col-span-2 space-y-6">
        {/* Mobile Search input */}
        <form onSubmit={handleSearchSubmit} className="relative block md:hidden">
          <div className="relative">
            <input
              type="text"
              placeholder="Search web dev discussions..."
              value={searchInput}
              onChange={handleSearchChange}
              onFocus={() => setShowSuggestions(true)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm pl-10 pr-4 py-2.5 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          </div>
        </form>

        {/* Suggestion autocomplete panel */}
        {showSuggestions && autocompleteSuggestions.length > 0 && (
          <div className="absolute z-20 mt-1 max-w-xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden divide-y divide-slate-150 dark:divide-slate-800">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 text-xs text-slate-450 dark:text-slate-500 font-medium">
              Did you mean these questions?
            </div>
            {autocompleteSuggestions.map((faq: any) => (
              <Link
                key={faq._id}
                to="/faq/$faqId"
                params={{ faqId: faq._id }}
                className="block p-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm transition-colors"
                onClick={() => setShowSuggestions(false)}
              >
                <div className="font-semibold text-indigo-600 dark:text-indigo-400">{faq.title}</div>
                <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">{faq.description}</div>
              </Link>
            ))}
          </div>
        )}

        {/* Active Filters Panel */}
        {(activeSubject || activeCategory || activeTag || activeSearch) && (
          <div className="bg-slate-100 px-4 py-3 rounded-2xl flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase text-black">Filters:</span>
              {activeSubject && (
                <span className="bg-white text-black text-xs px-2.5 py-1 rounded-lg shadow-sm">
                  Subject: {activeSubject}
                </span>
              )}
              {activeCategory && (
                <span className="bg-white text-black text-xs px-2.5 py-1 rounded-lg shadow-sm">
                  Category: {activeCategory}
                </span>
              )}
              {activeTag && (
                <span className="bg-white text-black text-xs px-2.5 py-1 rounded-lg shadow-sm">
                  Tag: #{activeTag}
                </span>
              )}
              {activeSearch && (
                <span className="bg-white text-black text-xs px-2.5 py-1 rounded-lg shadow-sm">
                  Query: "{activeSearch}"
                </span>
              )}
            </div>
            <button 
              onClick={clearFilters}
              className="text-xs text-rose-500 hover:text-rose-600 hover:underline font-medium"
            >
              Clear all
            </button>
          </div>
        )}

        {/* FEED HEADER & SORT TABS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Web Dev Feed</h1>
            {isRefetching && <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />}
          </div>
          
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-medium self-start sm:self-auto">
            {(['newest', 'trending', 'unanswered', 'views'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSortBy(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                  sortBy === tab 
                    ? 'bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400 font-bold' 
                    : 'text-slate-500 dark:text-slate-450 hover:text-slate-700 dark:hover:text-slate-250'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* FEED LIST */}
        <div className="space-y-4">
          {isLoading ? (
            // SKELETON LOADERS
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/30 dark:border-slate-800/30 animate-pulse space-y-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-10"></div>
                </div>
                <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-5/6"></div>
                <div className="flex gap-2">
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-16"></div>
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-16"></div>
                </div>
              </div>
            ))
          ) : faqs.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-12 text-center shadow-sm">
              <HelpCircle className="w-12 h-12 text-indigo-500/50 mx-auto mb-4" />
              <h3 className="text-lg font-bold">No FAQs found</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 max-w-md mx-auto">
                We couldn't find any questions matching your active filters. Try clearing them or ask your own question!
              </p>
              <button 
                onClick={clearFilters}
                className="mt-4 text-xs font-semibold text-indigo-500 hover:text-indigo-600 hover:underline"
              >
                Clear all active filters
              </button>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {faqs.map((faq: any, idx: number) => {
                const voteScore = faq.upvoteCount - faq.downvoteCount;
                const isUpvoted = user && faq.upvotes.includes(user.id);
                const isDownvoted = user && faq.downvotes.includes(user.id);

                return (
                  <motion.div
                    key={faq._id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25, delay: idx * 0.05 }}
                  >
                    <Link
                      to="/faq/$faqId"
                      params={{ faqId: faq._id }}
                      className="block bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/40 dark:hover:border-indigo-400/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group duration-200 relative overflow-hidden"
                    >
                      <div className="flex gap-4">
                        {/* Vote Side panel */}
                        <div className="flex flex-col items-center gap-1 self-start">
                          <button 
                            onClick={(e) => handleVote(faq._id, 'up', e)}
                            className={`p-1.5 rounded-lg transition-all ${
                              isUpvoted 
                                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 dark:text-slate-500'
                            }`}
                          >
                            <ChevronUp className="w-5 h-5" />
                          </button>
                          <span className="font-bold text-xs select-none text-slate-700 dark:text-slate-300">
                            {voteScore}
                          </span>
                          <button 
                            onClick={(e) => handleVote(faq._id, 'down', e)}
                            className={`p-1.5 rounded-lg transition-all ${
                              isDownvoted 
                                ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-450 dark:text-slate-500'
                            }`}
                          >
                            <ChevronDown className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Card Core Content */}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 text-xs flex-wrap">
                            <span className="font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">
                              {faq.subject}
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-450 dark:text-slate-450">
                              {faq.category}
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className={`capitalize font-medium ${
                              faq.difficulty === 'beginner' ? 'text-emerald-500' :
                              faq.difficulty === 'intermediate' ? 'text-amber-500' : 'text-rose-500'
                            }`}>
                              {faq.difficulty}
                            </span>
                          </div>

                          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {faq.title}
                          </h3>

                          <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2">
                            {faq.description.replace(/[#*`_]/g, '')}
                          </p>

                          <div className="flex items-center justify-between pt-3 text-[11px] text-slate-450 dark:text-slate-500">
                            <div className="flex items-center gap-4">
                              <span className="flex items-center gap-1.5">
                                <MessageSquare className="w-3.5 h-3.5" />
                                {faq.answerCount} answers
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Eye className="w-3.5 h-3.5" />
                                {faq.views} views
                              </span>
                              {faq.acceptedAnswer && (
                                <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 px-2 py-0.5 rounded font-semibold border border-emerald-250/20">
                                  Accepted Answer
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-slate-650 dark:text-slate-350">
                                @{faq.author?.username}
                              </span>
                              <span className="bg-amber-500/10 text-amber-500 px-1 py-0.5 rounded text-[9px] font-bold">
                                {faq.author?.reputation}
                              </span>
                            </div>
                          </div>

                          {faq.tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-2">
                              {faq.tags.map((tag: string) => (
                                <span 
                                  key={tag} 
                                  className="text-[10px] bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded border border-slate-200/20 dark:border-slate-850"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Load More Trigger */}
        {faqs.length >= limit && (
          <button 
            onClick={loadMore}
            className="w-full py-3 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-indigo-500/40 text-slate-600 dark:text-slate-300 font-semibold text-sm rounded-2xl shadow-sm hover:shadow active:scale-99 transition-all flex items-center justify-center gap-2"
          >
            <span>Load More Discussions</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </section>

      {/* RIGHT SIDEBAR: ASK BUTTON & LEADERBOARD */}
      <aside className="lg:col-span-1 space-y-6">
        <Link 
          to="/ask"
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-97 transition-all text-sm"
        >
          <Plus className="w-5 h-5" />
          <span>Ask New Question</span>
        </Link>

        {/* CONTRIBUTOR LEADERBOARD */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Top Contributors
          </h2>
          <div className="space-y-4">
            {leaderboard.length === 0 ? (
              <div className="text-xs text-slate-450 dark:text-slate-500">No contributors yet</div>
            ) : (
              leaderboard.map((leader: any, index: number) => (
                <div key={leader._id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-400 dark:text-slate-500 w-4">
                      {index + 1}
                    </span>
                    <div>
                      <div className="font-semibold">@{leader.username}</div>
                      <div className="flex gap-1.5 mt-0.5">
                        {leader.badges.map((badge: string) => (
                          <span key={badge} className="text-[9px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1 py-0.5 rounded">
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 font-bold text-amber-500">
                    <Award className="w-4.5 h-4.5" />
                    {leader.reputation}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
export default IndexComponent;

