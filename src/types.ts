export interface CodeSnippet {
  language: string;
  title: string;
  code: string;
  explanation?: string;
}

export interface DocArticle {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  content: string[]; // Standard paragraphs or sections
  keyConcepts?: string[];
  codeSnippets?: CodeSnippet[];
  diagramType?: 'forward-proxy' | 'reverse-proxy' | 'ssl-termination' | 'load-balancer' | 'mtls';
  additionalResources?: { label: string; url: string }[];
}

export interface DocSection {
  id: string;
  title: string;
  icon: string; // Icon name string to map to Lucide icons
  articles: DocArticle[];
}

export interface HeaderPair {
  key: string;
  value: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  source: 'client' | 'proxy' | 'server' | 'server1' | 'server2' | 'system';
  type: 'info' | 'success' | 'warning' | 'error' | 'network';
  message: string;
}

export interface SimulatorState {
  proxyType: 'forward' | 'reverse';
  authMethod: 'none' | 'basic' | 'token' | 'ip';
  sslTermination: boolean;
  loadBalancerAlg: 'round-robin' | 'least-conn' | 'ip-hash';
  customHeaders: HeaderPair[];
  requestPath: string;
  activeNode: 'client' | 'proxy' | 'lb' | 'server1' | 'server2' | 'none';
  serverWeights: { server1: number; server2: number };
  serverHealth: { server1: boolean; server2: boolean };
}
