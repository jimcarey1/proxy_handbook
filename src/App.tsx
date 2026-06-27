import { useState, useMemo, useRef } from 'react';
import { 
  Network, Shield, Key, Code, GitPullRequest, 
  Settings, Cloud, Search, Menu, X, Terminal, 
  BookOpen, PlayCircle, HelpCircle, ArrowRight, ArrowLeft, Laptop 
} from 'lucide-react';
import { DOC_SECTIONS } from './data/docs';
import { DocContent } from './components/DocContent';
import { ProxySimulator } from './components/ProxySimulator';
import { DocArticle, DocSection } from './types';

// Map icon string names to Lucide elements
const getSectionIcon = (name: string, className: string) => {
  switch (name) {
    case 'Network':
      return <Network className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'Key':
      return <Key className={className} />;
    case 'Code':
      return <Code className={className} />;
    case 'GitPullRequest':
      return <GitPullRequest className={className} />;
    case 'Settings':
      return <Settings className={className} />;
    case 'Cloud':
      return <Cloud className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'kb' | 'simulator'>('kb');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(DOC_SECTIONS[0].id);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(DOC_SECTIONS[0].articles[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsSidebarOpen(true);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setIsSidebarOpen(false);
    }, 200);
  };

  // Find currently selected Section and Article objects
  const activeSection = useMemo(() => {
    return DOC_SECTIONS.find(s => s.id === selectedSectionId) || DOC_SECTIONS[0];
  }, [selectedSectionId]);

  const activeArticle = useMemo(() => {
    return activeSection.articles.find(a => a.id === selectedArticleId) || activeSection.articles[0];
  }, [activeSection, selectedArticleId]);

  // Filter articles based on query (seaching titles, subtitles, and description)
  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    
    const query = searchQuery.toLowerCase().trim();
    const results: { section: DocSection; article: DocArticle }[] = [];

    DOC_SECTIONS.forEach(section => {
      section.articles.forEach(article => {
        if (
          article.title.toLowerCase().includes(query) ||
          (article.subtitle && article.subtitle.toLowerCase().includes(query)) ||
          article.description.toLowerCase().includes(query) ||
          article.content.some(p => p.toLowerCase().includes(query))
        ) {
          results.push({ section, article });
        }
      });
    });

    return results;
  }, [searchQuery]);

  // Handle click on sidebar item
  const handleArticleSelect = (sectionId: string, articleId: string) => {
    setSelectedSectionId(sectionId);
    setSelectedArticleId(articleId);
    setSearchQuery(''); // Clear search on select to keep UI neat
    setIsSidebarOpen(false); // Close sidebar
    setActiveTab('kb'); // Force switch to handbook tab
  };

  // Flattened articles list for previous/next pagination
  const allArticlesFlat = useMemo(() => {
    const list: { sectionId: string; articleId: string; articleTitle: string; sectionTitle: string }[] = [];
    DOC_SECTIONS.forEach(section => {
      section.articles.forEach(article => {
        list.push({
          sectionId: section.id,
          articleId: article.id,
          articleTitle: article.title,
          sectionTitle: section.title,
        });
      });
    });
    return list;
  }, []);

  const currentArticleIndex = useMemo(() => {
    return allArticlesFlat.findIndex(
      item => item.sectionId === selectedSectionId && item.articleId === selectedArticleId
    );
  }, [allArticlesFlat, selectedSectionId, selectedArticleId]);

  const prevArticle = useMemo(() => {
    if (currentArticleIndex > 0) {
      return allArticlesFlat[currentArticleIndex - 1];
    }
    return null;
  }, [allArticlesFlat, currentArticleIndex]);

  const nextArticle = useMemo(() => {
    if (currentArticleIndex !== -1 && currentArticleIndex < allArticlesFlat.length - 1) {
      return allArticlesFlat[currentArticleIndex + 1];
    }
    return null;
  }, [allArticlesFlat, currentArticleIndex]);

  const navigateToArticle = (sectionId: string, articleId: string) => {
    setSelectedSectionId(sectionId);
    setSelectedArticleId(articleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* 1. Global Header Navbar */}
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Left: Menu Toggle + Logo */}
          <div className="flex items-center space-x-4">
            {/* Toggle menu on the left side - triggers on hover and click */}
            <button
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onClick={() => setIsSidebarOpen(prev => !prev)}
              className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-sky-400 hover:border-slate-700 transition cursor-pointer flex items-center justify-center shadow-lg relative"
              title="Hover to view Sidebar"
              id="sidebar-toggle-menu"
            >
              {isSidebarOpen ? <X className="w-5 h-5 text-indigo-400" /> : <Menu className="w-5 h-5 text-sky-400" />}
              {/* Pulsing notification indicator */}
              {!isSidebarOpen && (
                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
                </span>
              )}
            </button>

            {/* Logo & Platform tag */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-tr from-sky-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-sky-500/10">
                <Network className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base lg:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                  Proxy Handbook
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-400 font-normal">
                    v1.2.0
                  </span>
                </h1>
                <p className="text-[10px] text-slate-400 font-mono hidden sm:block">
                  Interactive Protocols & Go Architecture Guide
                </p>
              </div>
            </div>
          </div>

          {/* Right: Core Tab Switchers */}
          <div className="flex items-center space-x-2">
            <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex space-x-1">
              <button
                onClick={() => setActiveTab('kb')}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'kb'
                    ? 'bg-slate-900 text-sky-400 border border-slate-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                id="tab-kb"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Handbook Docs</span>
              </button>
              <button
                onClick={() => setActiveTab('simulator')}
                className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'simulator'
                    ? 'bg-slate-900 text-indigo-400 border border-slate-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                id="tab-simulator"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Visual Simulator</span>
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* 2. Main Body Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 lg:px-8 relative grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Knowledge Base Mode Navigation Layout */}
        {activeTab === 'kb' && (
          <>
            {/* Sidebar Column Panel - Triggers hover and matches panel overlay style */}
            <aside 
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              className={`
                bg-slate-950/95 backdrop-blur-md border-r border-slate-800 p-6
                fixed top-0 left-0 z-50 w-80 h-full overflow-y-auto 
                shadow-2xl shadow-black/90 transform transition-transform duration-300 ease-in-out
                ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
              `}
            >
              <div className="space-y-6">
                
                {/* Sidebar Header Title */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
                  <div className="flex items-center space-x-2">
                    <div className="bg-gradient-to-tr from-sky-500 to-indigo-600 p-1.5 rounded-lg shadow-md">
                      <Network className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-sm text-white">Handbook Chapters</span>
                  </div>
                  <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Search Inputs box */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold font-mono text-slate-400 uppercase tracking-widest block">
                    Protocol Index Search
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search articles & Go codes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-sans"
                      id="search-input"
                    />
                  </div>
                </div>

                {/* Categorized Menu Scroll */}
                <div className="space-y-5 overflow-y-auto pr-1">
                  
                  {/* Rendering Search Results */}
                  {filteredResults ? (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                          Matched query results ({filteredResults.length})
                        </span>
                        <button
                          onClick={() => setSearchQuery('')}
                          className="text-[9px] text-rose-400 hover:underline font-mono"
                        >
                          Clear
                        </button>
                      </div>
                      
                      <div className="space-y-1">
                        {filteredResults.map(({ section, article }) => (
                          <button
                            key={article.id}
                            onClick={() => handleArticleSelect(section.id, article.id)}
                            className="w-full text-left p-2.5 rounded-lg border border-slate-800 bg-slate-950/60 hover:bg-slate-900 hover:border-slate-700 transition block group text-xs"
                          >
                            <span className="text-[10px] text-indigo-400 font-mono block mb-1">
                              {section.title.split('. ')[1]}
                            </span>
                            <span className="font-semibold text-slate-200 group-hover:text-white block truncate">
                              {article.title}
                            </span>
                            <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                              {article.description}
                            </span>
                          </button>
                        ))}
                        {filteredResults.length === 0 && (
                          <span className="text-xs text-slate-500 font-mono block text-center py-4 italic">
                            No match found. Try "mTLS", "golang", or "AWS".
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Standard Categorized list */
                    DOC_SECTIONS.map((section) => (
                      <div key={section.id} className="space-y-1.5">
                        {/* Section Header */}
                        <div className="flex items-center space-x-2 px-1 py-1">
                          {getSectionIcon(section.icon, "w-4 h-4 text-sky-400")}
                          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
                            {section.title}
                          </h3>
                        </div>

                        {/* Article child buttons */}
                        <div className="space-y-1 pl-6">
                          {section.articles.map((article) => {
                            const isSelected = selectedSectionId === section.id && selectedArticleId === article.id;
                            return (
                              <button
                                key={article.id}
                                onClick={() => handleArticleSelect(section.id, article.id)}
                                className={`w-full text-left py-2 px-3 rounded-lg text-xs transition flex items-center justify-between group cursor-pointer ${
                                  isSelected
                                    ? 'bg-slate-900 border border-slate-800/80 text-sky-400 font-semibold shadow-inner'
                                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                                }`}
                                id={`menu-item-${article.id}`}
                              >
                                <span className="truncate">{article.title}</span>
                                <ArrowRight className={`w-3.5 h-3.5 shrink-0 ml-2 transition-transform duration-300 ${
                                  isSelected 
                                    ? 'text-sky-400 opacity-100 translate-x-0' 
                                    : 'text-slate-600 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0'
                                }`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}

                </div>
              </div>
            </aside>

            {/* Core Doc Content Reading Pane Column - Expanded to full width */}
            <div className="lg:col-span-12 space-y-6">
              <DocContent 
                section={activeSection} 
                article={activeArticle} 
              />

              {/* Navigation Pagination Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 pb-2 border-t border-slate-800">
                {prevArticle ? (
                  <button
                    onClick={() => navigateToArticle(prevArticle.sectionId, prevArticle.articleId)}
                    className="w-full sm:w-auto flex items-center gap-3 px-5 py-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 hover:text-sky-400 text-slate-300 font-medium text-sm transition group cursor-pointer text-left"
                    id="prev-article-btn"
                  >
                    <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-sky-400 transition-transform group-hover:-translate-x-1" />
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">Previous</span>
                      <span className="truncate max-w-[200px] block font-semibold text-slate-200 group-hover:text-white">{prevArticle.articleTitle}</span>
                    </div>
                  </button>
                ) : (
                  <div className="hidden sm:block w-1" />
                )}

                {nextArticle ? (
                  <button
                    onClick={() => navigateToArticle(nextArticle.sectionId, nextArticle.articleId)}
                    className="w-full sm:w-auto flex items-center justify-between gap-3 px-5 py-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 hover:text-indigo-400 text-slate-300 font-medium text-sm transition group cursor-pointer text-right ml-auto"
                    id="next-article-btn"
                  >
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">Next</span>
                      <span className="truncate max-w-[200px] block font-semibold text-slate-200 group-hover:text-white">{nextArticle.articleTitle}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-transform group-hover:translate-x-1" />
                  </button>
                ) : (
                  <div className="hidden sm:block w-1" />
                )}
              </div>
            </div>
          </>
        )}

        {/* Visual Simulator Sandbox Mode Layout */}
        {activeTab === 'simulator' && (
          <div className="lg:col-span-12">
            <ProxySimulator />
          </div>
        )}

      </main>

      {/* 3. Global footer indicators */}
      <footer className="bg-slate-900 border-t border-slate-800 px-4 py-6 lg:px-8 mt-12 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Interactive Educational Sandbox active</span>
          </div>
          <div>
            Built with React 19, Go Standards & Tailwind CSS. All rights reserved.
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <Laptop className="w-3.5 h-3.5" />
            <span>UTC Time: 2026-06-27</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
