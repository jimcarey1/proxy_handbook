import React from 'react';
import { DocSection, DocArticle } from '../types';
import { CodeBlock } from './CodeBlock';
import { 
  ArrowRight, Shield, Award, Terminal, 
  HelpCircle, CheckCircle2, Server, Lock, ExternalLink 
} from 'lucide-react';

interface DocContentProps {
  section: DocSection;
  article: DocArticle;
}

export const DocContent: React.FC<DocContentProps> = ({ section, article }) => {
  
  // Render clean micro SVG diagrams based on documentation concepts
  const renderDiagram = (type: DocArticle['diagramType']) => {
    if (!type) return null;

    switch (type) {
      case 'forward-proxy':
        return (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 my-6 text-center shadow-inner">
            <span className="text-[10px] font-mono text-slate-500 block uppercase mb-4 tracking-wider">
              Architecture Concept: Forward Proxy (Client Buffer)
            </span>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 py-2">
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 px-4 py-3 rounded-lg min-w-[100px]">
                <span className="text-xs font-semibold text-sky-400 font-mono">My Client</span>
                <span className="text-[9px] text-slate-500 font-mono mt-0.5">IP: 192.168.1.50</span>
              </div>
              
              <ArrowRight className="w-5 h-5 text-slate-600 rotate-90 sm:rotate-0" />
              
              <div className="flex flex-col items-center bg-sky-950/20 border-2 border-sky-500/80 px-4 py-3 rounded-lg min-w-[120px] relative">
                <span className="absolute -top-2 px-1.5 bg-sky-500 text-slate-950 text-[8px] font-bold font-mono rounded">
                  PROXY (SQUID)
                </span>
                <span className="text-xs font-semibold text-slate-300 font-mono">Forward Gateway</span>
                <span className="text-[9px] text-sky-400 font-mono mt-0.5">Outgoing IP: 198.51.100.42</span>
              </div>
              
              <ArrowRight className="w-5 h-5 text-slate-600 rotate-90 sm:rotate-0" />
              
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 px-4 py-3 rounded-lg min-w-[100px]">
                <span className="text-xs font-semibold text-slate-400 font-mono">Target Host</span>
                <span className="text-[9px] text-rose-400 font-mono mt-0.5">Sees Proxy IP ONLY</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed max-w-xl mx-auto italic">
              "The destination server remains completely unaware of the client's local IP address, blocking tracking cookies and ensuring privacy."
            </p>
          </div>
        );

      case 'reverse-proxy':
        return (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 my-6 text-center shadow-inner">
            <span className="text-[10px] font-mono text-slate-500 block uppercase mb-4 tracking-wider">
              Architecture Concept: Reverse Proxy (Gateway Guard)
            </span>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 py-2">
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg">
                <span className="text-xs font-semibold text-slate-400 font-mono">Public Client</span>
              </div>
              
              <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 md:rotate-0" />
              
              <div className="flex flex-col items-center bg-indigo-950/20 border-2 border-indigo-500 px-4 py-3 rounded-lg min-w-[130px] relative">
                <span className="absolute -top-2 px-1.5 bg-indigo-500 text-white text-[8px] font-bold font-mono rounded">
                  REVERSE PROXY (NGINX)
                </span>
                <span className="text-xs font-semibold text-slate-300 font-mono">Edge Interface</span>
                <span className="text-[9px] text-indigo-400 font-mono mt-0.5">IP: 203.0.113.1</span>
              </div>
              
              <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 md:rotate-0" />
              
              {/* Target Pools */}
              <div className="flex flex-col gap-2">
                <div className="bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded text-[11px] font-mono text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  App Server 1 (10.0.1.10)
                </div>
                <div className="bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded text-[11px] font-mono text-slate-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  App Server 2 (10.0.1.11)
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed max-w-xl mx-auto italic">
              "The client only sends requests to Nginx. Nginx shields backend servers inside a private subnet, load-balancing requests seamlessly."
            </p>
          </div>
        );

      case 'ssl-termination':
        return (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 my-6 text-center shadow-inner">
            <span className="text-[10px] font-mono text-slate-500 block uppercase mb-4 tracking-wider">
              Flow Map: Edge SSL Termination vs. Plaintext Subnet
            </span>
            <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-6 py-2">
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg">
                <span className="text-xs font-semibold text-slate-400 font-mono">Client Node</span>
              </div>
              
              <div className="flex flex-col items-center shrink-0">
                <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
                  <Lock className="w-3 h-3" /> HTTPS (Encrypted)
                </span>
                <ArrowRight className="w-16 h-4 text-slate-600 hidden lg:block" />
                <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 lg:hidden" />
              </div>
              
              <div className="flex flex-col items-center bg-indigo-950/25 border border-indigo-500/80 px-4 py-3 rounded-lg text-center relative">
                <span className="text-xs font-semibold text-indigo-300 font-mono">SSL Decrypting Gateway</span>
                <span className="text-[8px] text-slate-400 font-mono uppercase bg-slate-900 px-1 py-0.5 mt-1 border border-slate-800">
                  Nginx / AWS ALB
                </span>
              </div>
              
              <div className="flex flex-col items-center shrink-0">
                <span className="text-[9px] text-rose-400 font-mono flex items-center gap-1">
                  HTTP (Decrypted Plaintext)
                </span>
                <ArrowRight className="w-16 h-4 text-slate-600 hidden lg:block" />
                <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 lg:hidden" />
              </div>
              
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg">
                <span className="text-xs font-semibold text-slate-400 font-mono">Backend App</span>
                <span className="text-[9px] text-slate-500 mt-0.5">CPU spared from crypto</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed max-w-xl mx-auto italic">
              "By resolving certificates at the proxy boundary, backend instances save massive computational resources, optimizing scale throughput."
            </p>
          </div>
        );

      case 'load-balancer':
        return (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 my-6 text-center shadow-inner">
            <span className="text-[10px] font-mono text-slate-500 block uppercase mb-4 tracking-wider">
              Distribution Flow: Least-Connections Load Balancing
            </span>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 py-2">
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-center">
                <span className="text-xs font-mono font-medium text-slate-300">Incoming Requests</span>
                <span className="text-[10px] text-indigo-400 animate-pulse mt-0.5">● ● ● stream</span>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 sm:rotate-0" />

              <div className="flex flex-col items-center bg-violet-950/20 border border-violet-500 px-4 py-3 rounded-lg text-center">
                <span className="text-xs font-semibold text-violet-300 font-mono">Reverse Proxy Balancer</span>
                <span className="text-[9px] text-slate-500 mt-0.5 font-mono">Least connections evaluation</span>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 sm:rotate-0" />

              <div className="flex flex-col gap-2">
                <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-[10px] font-mono text-slate-400 flex items-center justify-between gap-4">
                  <span>Server A (Busy)</span>
                  <span className="text-rose-400">12 active conn</span>
                </div>
                <div className="bg-emerald-950/20 border border-emerald-800 px-3 py-1.5 rounded text-[10px] font-mono text-emerald-400 flex items-center justify-between gap-4">
                  <span>Server B (Routed)</span>
                  <span className="text-emerald-400 font-bold">2 active conn</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'mtls':
        return (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 my-6 text-center shadow-inner">
            <span className="text-[10px] font-mono text-slate-500 block uppercase mb-4 tracking-wider">
              Secure Sequence: Mutual TLS Certificate Verification Handshake
            </span>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 py-2">
              <div className="flex flex-col items-center bg-slate-900 border border-slate-800 p-3 rounded-lg min-w-[120px]">
                <span className="text-xs font-semibold text-slate-300 font-mono">Client</span>
                <span className="text-[9px] text-emerald-400 mt-1 font-mono">Present Client Cert ✓</span>
              </div>

              <div className="flex flex-col items-center shrink-0">
                <span className="text-[8px] text-slate-500 font-mono uppercase bg-slate-900 px-1 py-0.5 rounded border border-slate-800">
                  Dual trust validation
                </span>
                <ArrowRight className="w-20 h-4 text-slate-600 hidden md:block" />
                <ArrowRight className="w-4 h-4 text-slate-600 rotate-90 md:hidden" />
              </div>

              <div className="flex flex-col items-center bg-indigo-950/20 border border-indigo-500 p-3 rounded-lg min-w-[120px]">
                <span className="text-xs font-semibold text-slate-300 font-mono">Proxy Gateway</span>
                <span className="text-[9px] text-emerald-400 mt-1 font-mono">Present Server Cert ✓</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed max-w-xl mx-auto italic">
              "Both nodes exchange and programmatically verify each other’s certificates against a mutual Trust Store, guaranteeing zero unauthorized spoofing."
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 lg:p-8 space-y-6" id={`article-${article.id}`}>
      
      {/* Category Tag & Header info */}
      <div className="space-y-2">
        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded bg-indigo-950/40 border border-indigo-900/50 text-indigo-400 uppercase tracking-widest">
          {section.title}
        </span>
        <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-white pt-2">
          {article.title}
        </h2>
        {article.subtitle && (
          <p className="text-sm font-mono text-slate-400 font-medium">
            {article.subtitle}
          </p>
        )}
      </div>

      <div className="border-b border-slate-800/80 pb-4">
        <p className="text-slate-300 text-sm leading-relaxed">
          {article.description}
        </p>
      </div>

      {/* Main Text Content Paragraphs */}
      <div className="space-y-4 text-slate-300 text-sm leading-relaxed">
        {article.content.map((paragraph, index) => (
          <p key={index} className="indent-0">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Concept Diagram */}
      {article.diagramType && renderDiagram(article.diagramType)}

      {/* Key Concepts Bullet highlights */}
      {article.keyConcepts && article.keyConcepts.length > 0 && (
        <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-5 space-y-3">
          <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" />
            Core Architectural Principles
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-400">
            {article.keyConcepts.map((concept, idx) => {
              const [boldText, normalText] = concept.split(':');
              return (
                <li key={idx} className="flex items-start gap-2 bg-slate-900/40 p-2.5 rounded border border-slate-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-300 font-medium">{boldText}:</strong>
                    {normalText}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Code Snippets Section */}
      {article.codeSnippets && article.codeSnippets.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Technical Implementation Blocks
            </h4>
          </div>
          {article.codeSnippets.map((snippet, idx) => (
            <div key={idx} className="space-y-2">
              <CodeBlock 
                code={snippet.code} 
                language={snippet.language} 
                title={snippet.title} 
              />
              {snippet.explanation && (
                <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-900 leading-relaxed">
                  <strong className="text-slate-200">Implementation note:</strong> {snippet.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Additional External Resources links */}
      {article.additionalResources && article.additionalResources.length > 0 && (
        <div className="pt-6 border-t border-slate-800/80">
          <span className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider block mb-3">
            External References & Guides
          </span>
          <div className="flex flex-wrap gap-3">
            {article.additionalResources.map((res, idx) => (
              <a
                key={idx}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs bg-slate-950 border border-slate-850 hover:border-slate-700 text-sky-400 hover:text-sky-300 px-3 py-2 rounded-lg transition flex items-center gap-1.5 focus:outline-none"
                id={`ref-link-${idx}`}
              >
                <ExternalLink className="w-3 h-3" />
                <span>{res.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
