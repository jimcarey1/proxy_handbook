import React, { useState, useEffect } from 'react';
import { 
  Play, RotateCcw, AlertTriangle, ShieldCheck, Database, 
  HelpCircle, Server, User, Cpu, Settings, RefreshCw, Key, 
  Plus, Trash2, ArrowRight, CheckCircle2, Lock, Unlock, WifiOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HeaderPair, LogEntry, SimulatorState } from '../types';

export const ProxySimulator: React.FC = () => {
  // State initialization
  const [state, setState] = useState<SimulatorState>({
    proxyType: 'reverse',
    authMethod: 'none',
    sslTermination: true,
    loadBalancerAlg: 'round-robin',
    customHeaders: [
      { key: 'User-Agent', value: 'Mozilla/5.0 (ClientApp)' },
      { key: 'Accept', value: 'application/json' }
    ],
    requestPath: '/api/users',
    activeNode: 'none',
    serverWeights: { server1: 3, server2: 1 },
    serverHealth: { server1: true, server2: true }
  });

  const [requestMethod, setRequestMethod] = useState<'GET' | 'POST'>('GET');
  const [authUsername, setAuthUsername] = useState('admin');
  const [authPassword, setAuthPassword] = useState('password123');
  const [headerKey, setHeaderKey] = useState('');
  const [headerValue, setHeaderValue] = useState('');
  
  // Animation and processing states
  const [isSimulating, setIsSimulating] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [selectedServer, setSelectedServer] = useState<'server1' | 'server2' | 'none'>('none');
  const [responseCode, setResponseCode] = useState<number | null>(null);
  const [responseBody, setResponseBody] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [lastRoutedServer, setLastRoutedServer] = useState<'server1' | 'server2'>('server2'); // For round robin alternation
  const [activeConnections, setActiveConnections] = useState({ server1: 4, server2: 1 }); // Mock connections for Least Conn

  // Headers Inspector States
  const [clientHeadersSent, setClientHeadersSent] = useState<HeaderPair[]>([]);
  const [proxyHeadersReceived, setProxyHeadersReceived] = useState<HeaderPair[]>([]);
  const [proxyHeadersSent, setProxyHeadersSent] = useState<HeaderPair[]>([]);
  const [serverHeadersReceived, setServerHeadersReceived] = useState<HeaderPair[]>([]);

  // Add system logs helper
  const addLog = (message: string, source: LogEntry['source'] = 'system', type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleTimeString(),
      source,
      type,
      message
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Preset quick URLs
  const handlePresetPath = (path: string) => {
    setState(prev => ({ ...prev, requestPath: path }));
  };

  // Add custom header
  const addHeader = () => {
    if (headerKey.trim() && headerValue.trim()) {
      setState(prev => ({
        ...prev,
        customHeaders: [...prev.customHeaders, { key: headerKey.trim(), value: headerValue.trim() }]
      }));
      setHeaderKey('');
      setHeaderValue('');
    }
  };

  // Remove custom header
  const removeHeader = (index: number) => {
    setState(prev => ({
      ...prev,
      customHeaders: prev.customHeaders.filter((_, i) => i !== index)
    }));
  };

  // Clear logs
  const clearLogs = () => {
    setLogs([]);
    setResponseCode(null);
    setResponseBody('');
    setCurrentStep(-1);
    setSelectedServer('none');
    setState(prev => ({ ...prev, activeNode: 'none' }));
  };

  // Auto-generate some initial logs on load
  useEffect(() => {
    addLog('Proxy Simulator initialized. Ready to inspect HTTP requests.', 'system', 'info');
    addLog('Select proxy behaviors from the left control panel and click "Run Simulation".', 'system', 'success');
  }, []);

  // Main simulation orchestrator
  const runSimulation = async () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setResponseCode(null);
    setResponseBody('');
    setSelectedServer('none');
    setCurrentStep(0);
    
    // 1. Prepare initial client headers
    const initialHeaders: HeaderPair[] = [...state.customHeaders];
    
    // Add mTLS indicator header if selected
    if (state.authMethod === 'ip') {
      // client header sent won't have credentials
    } else if (state.authMethod === 'basic') {
      if (authUsername && authPassword) {
        // Mock base64 encoding
        const b64 = btoa(`${authUsername}:${authPassword}`);
        initialHeaders.push({ key: 'Proxy-Authorization', value: `Basic ${b64}` });
      }
    }
    
    setClientHeadersSent(initialHeaders);
    setProxyHeadersReceived(initialHeaders);

    // Timeline Steps:
    // 0: Client builds request & triggers TLS Handshake
    // 1: Reaches Proxy (checks security protocols & authentication)
    // 2: Proxy SSL termination & headers enrichment
    // 3: Reaches Load Balancer (evaluates routing algorithms) [Only if reverse proxy]
    // 4: Request forwarded to selected Server (Server evaluates and compiles response)
    // 5: Response flows back through Proxy, and reaches client.

    // Step 0: Client launches request
    setState(prev => ({ ...prev, activeNode: 'client' }));
    addLog(`Client initiated ${requestMethod} HTTP/1.1 request to ${state.requestPath}`, 'client', 'network');
    
    if (state.sslTermination) {
      addLog('Client initiating TLS Client Hello handshake...', 'client', 'info');
    } else {
      addLog('Client initiating unencrypted TCP connection...', 'client', 'info');
    }

    await sleep(1500);

    // Step 1: Request reaches Proxy
    setCurrentStep(1);
    setState(prev => ({ ...prev, activeNode: 'proxy' }));
    addLog('TCP Connection established on Proxy gateway. Reading headers...', 'proxy', 'info');
    
    // Authenticate client
    let authPassed = true;
    if (state.authMethod === 'basic') {
      const authHeader = initialHeaders.find(h => h.key === 'Proxy-Authorization');
      if (!authHeader || authUsername !== 'admin' || authPassword !== 'password123') {
        authPassed = false;
        addLog('Proxy Authentication challenge triggered: Username/Password mismatch.', 'proxy', 'warning');
        addLog('Returning HTTP 407 Proxy Authentication Required.', 'proxy', 'error');
        setResponseCode(407);
        setResponseBody('407 Proxy Authentication Required\n\nVerify credentials (User: "admin", Password: "password123") in left side panel.');
        setState(prev => ({ ...prev, activeNode: 'client' }));
        setIsSimulating(false);
        return;
      } else {
        addLog('Proxy Authentication Success (Basic Auth verified).', 'proxy', 'success');
      }
    } else if (state.authMethod === 'ip') {
      addLog('Proxy verifying client remote socket IP: 198.51.100.42 against network ACL...', 'proxy', 'info');
      addLog('Access Granted: Client IP matches whitelisted range (198.51.100.0/24).', 'proxy', 'success');
    } else if (state.authMethod === 'token') {
      addLog('Proxy establishing Mutual TLS (mTLS) handshake...', 'proxy', 'info');
      addLog('mTLS: Client presented certificate signed by Trusted Enterprise Root CA.', 'proxy', 'success');
    }

    await sleep(1500);

    // Step 2: SSL Termination / Headers Modification at Proxy
    setCurrentStep(2);
    let enrichedHeaders = [...initialHeaders];
    
    // Strip Proxy-Auth to prevent downstream security leaks
    enrichedHeaders = enrichedHeaders.filter(h => h.key !== 'Proxy-Authorization');

    // Add X-Forwarded-For, X-Real-IP, X-Forwarded-Proto
    enrichedHeaders.push({ key: 'X-Real-IP', value: '198.51.100.42' });
    enrichedHeaders.push({ key: 'X-Forwarded-For', value: '198.51.100.42' });
    enrichedHeaders.push({ key: 'X-Forwarded-Proto', value: state.sslTermination ? 'https' : 'http' });

    if (state.authMethod === 'token') {
      enrichedHeaders.push({ key: 'X-SSL-Client-Subject', value: 'CN=client-app,O=Enterprise Corp' });
      enrichedHeaders.push({ key: 'X-SSL-Client-Verified', value: 'SUCCESS' });
    }

    setProxyHeadersSent(enrichedHeaders);
    setServerHeadersReceived(enrichedHeaders);

    if (state.sslTermination) {
      addLog('Proxy terminating SSL/TLS connection. Decrypting packet payload...', 'proxy', 'success');
    }
    addLog('Proxy writing client metadata into downstream headers: X-Forwarded-For, X-Real-IP, X-Forwarded-Proto.', 'proxy', 'info');

    await sleep(1500);

    // Step 3: Load Balancing (only if Reverse Proxy is selected)
    let finalTarget: 'server1' | 'server2' = 'server1';
    
    if (state.proxyType === 'reverse') {
      setCurrentStep(3);
      setState(prev => ({ ...prev, activeNode: 'lb' }));
      addLog(`Load Balancer evaluating active backend server nodes...`, 'proxy', 'info');

      // Check health
      if (!state.serverHealth.server1 && !state.serverHealth.server2) {
        addLog('CRITICAL: All backend servers in upstream pool are OFFLINE.', 'proxy', 'error');
        addLog('Returning HTTP 502 Bad Gateway.', 'proxy', 'error');
        setResponseCode(502);
        setResponseBody('52 Bad Gateway\n\nNo active, healthy upstream servers are available to service this request.');
        setState(prev => ({ ...prev, activeNode: 'client' }));
        setIsSimulating(false);
        return;
      }

      // Filter healthy servers
      const healthyServers: ('server1' | 'server2')[] = [];
      if (state.serverHealth.server1) healthyServers.push('server1');
      if (state.serverHealth.server2) healthyServers.push('server2');

      if (healthyServers.length === 1) {
        finalTarget = healthyServers[0];
        addLog(`Single Healthy Server fallback: Routing traffic to healthy node: ${finalTarget.toUpperCase()}`, 'proxy', 'warning');
      } else {
        // Evaluate routing algorithm
        if (state.loadBalancerAlg === 'round-robin') {
          // Alternate
          finalTarget = lastRoutedServer === 'server1' ? 'server2' : 'server1';
          setLastRoutedServer(finalTarget);
          addLog(`Round-Robin routing: Alternating to next sequential node: ${finalTarget.toUpperCase()}`, 'proxy', 'success');
        } else if (state.loadBalancerAlg === 'least-conn') {
          // Choose one with fewer connections
          if (activeConnections.server1 <= activeConnections.server2) {
            finalTarget = 'server1';
          } else {
            finalTarget = 'server2';
          }
          addLog(`Least-Connections: Routing to node with lowest concurrent connections (Server 1: ${activeConnections.server1} conn, Server 2: ${activeConnections.server2} conn) -> ${finalTarget.toUpperCase()}`, 'proxy', 'success');
        } else {
          // IP Hash: Hash of '198.51.100.42' maps stably to Server 1
          finalTarget = 'server1';
          addLog(`IP-Hash routing: Client IP '198.51.100.42' hashed stably. Pinning connection -> ${finalTarget.toUpperCase()}`, 'proxy', 'success');
        }
      }

      await sleep(1500);
    } else {
      // Forward Proxy directly hits the simulated endpoint. For illustration we route to Server 1.
      if (!state.serverHealth.server1) {
        addLog('Forward proxy error: Simulated Destination target host resolved as offline.', 'proxy', 'error');
        setResponseCode(504);
        setResponseBody('504 Gateway Timeout\n\nUnable to resolve or reach simulated destination server.');
        setState(prev => ({ ...prev, activeNode: 'client' }));
        setIsSimulating(false);
        return;
      }
      finalTarget = 'server1';
    }

    // Step 4: Reaches Destination Web Server
    setCurrentStep(4);
    setSelectedServer(finalTarget);
    setState(prev => ({ ...prev, activeNode: finalTarget }));
    
    addLog(`Request forwarded to backend: ${finalTarget.toUpperCase()} on internal network port 8080.`, finalTarget, 'network');
    addLog(`${finalTarget.toUpperCase()} validated headers and path "${state.requestPath}". Compiling output...`, finalTarget, 'info');

    // Handle payload/path specific responses
    let status = 200;
    let body = '';
    
    if (state.requestPath === '/secure/dashboard') {
      if (state.authMethod === 'none') {
        status = 403;
        body = '403 Forbidden\n\nUnauthenticated proxy request was barred by Web Server security policies.';
        addLog('Web Server returned HTTP 403 Forbidden. Access blocked on secure resource.', finalTarget, 'warning');
      } else {
        status = 200;
        body = `{\n  "status": "authorized",\n  "node": "${finalTarget.toUpperCase()}",\n  "msg": "Welcome to the secure administrator panel!",\n  "client_origin_ip": "198.51.100.42",\n  "proxy_security": "${state.authMethod.toUpperCase()}"\n}`;
        addLog('Web Server authorized client request. Compiling response payload.', finalTarget, 'success');
      }
    } else if (state.requestPath === '/api/users') {
      status = 200;
      body = `{\n  "server_node": "${finalTarget.toUpperCase()}",\n  "timestamp": ${Date.now()},\n  "users": [\n    {"id": 101, "name": "Satoshi", "role": "DevOps"},\n    {"id": 102, "name": "Ada", "role": "Security Architect"}\n  ]\n}`;
      addLog('Web Server returned HTTP 200 OK. Fetching JSON user array completed.', finalTarget, 'success');
    } else if (state.requestPath === '/download/file') {
      status = 200;
      body = `{\n  "status": "streaming_download",\n  "filename": "proxy-protocols-handbook.pdf",\n  "size_bytes": 10485760,\n  "checksum": "sha256-f6d89a20bc120"\n}`;
      addLog('Web Server streaming binary file stream. Response piped to backend pool.', finalTarget, 'success');
    } else {
      status = 200;
      body = `<!DOCTYPE html>\n<html>\n<head>\n  <title>Proxy Sample Server</title>\n</head>\n<body>\n  <h1>Connection Handled successfully by ${finalTarget.toUpperCase()}!</h1>\n  <p>Proxy Protocol used: ${state.sslTermination ? 'HTTPS TLSv1.3' : 'HTTP plaintext'}</p>\n</body>\n</html>`;
      addLog('Web Server successfully compiled index.html template response.', finalTarget, 'success');
    }

    await sleep(1500);

    // Step 5: Flows back to client through Proxy
    setCurrentStep(5);
    setState(prev => ({ ...prev, activeNode: 'proxy' }));
    addLog(`Server responded with Status: ${status}. Piping response back through Proxy...`, 'proxy', 'network');
    
    if (state.sslTermination) {
      addLog('Proxy encrypting server response payload using negotiated TLS v1.3 symmetric keys...', 'proxy', 'info');
    }
    
    await sleep(1200);

    // Finished: Client receives response
    setState(prev => ({ ...prev, activeNode: 'client' }));
    addLog(`Client received response. Status Code: ${status}`, 'client', 'success');
    setResponseCode(status);
    setResponseBody(body);
    setIsSimulating(false);
    
    // Simulate dynamic connection count variation for Least Conn
    setActiveConnections(prev => ({
      server1: Math.max(1, prev.server1 + (Math.random() > 0.5 ? 1 : -1)),
      server2: Math.max(1, prev.server2 + (Math.random() > 0.5 ? 1 : -1))
    }));
  };

  // Sleep utility helper for visual pacing
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="proxy-simulator-root">
      
      {/* Parameters panel */}
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 uppercase tracking-wider">
            <Settings className="w-4 h-4 text-sky-400" />
            1. Proxy Strategy Configuration
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Choose the core topology and security options for your proxy gateway.
          </p>
        </div>

        {/* Proxy Type Selection */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Proxy Topologies</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setState(prev => ({ ...prev, proxyType: 'forward' }));
                addLog('Switched Topology to Forward Proxy (represents Client outbound connection).', 'system', 'info');
              }}
              disabled={isSimulating}
              className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all flex flex-col items-center gap-1 ${
                state.proxyType === 'forward'
                  ? 'bg-sky-500/10 border-sky-500 text-sky-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Forward Proxy</span>
            </button>
            <button
              onClick={() => {
                setState(prev => ({ ...prev, proxyType: 'reverse' }));
                addLog('Switched Topology to Reverse Proxy (represents Server ingress gateway with upstream pool).', 'system', 'info');
              }}
              disabled={isSimulating}
              className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all flex flex-col items-center gap-1 ${
                state.proxyType === 'reverse'
                  ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <Server className="w-4 h-4" />
              <span>Reverse Proxy</span>
            </button>
          </div>
        </div>

        {/* Authentication Selection */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Client Authentication</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'none', label: 'No Auth', icon: Unlock },
              { id: 'basic', label: 'Basic Credentials', icon: Key },
              { id: 'ip', label: 'IP Access Control', icon: User },
              { id: 'token', label: 'Mutual TLS (mTLS)', icon: ShieldCheck }
            ].map(method => {
              const Icon = method.icon;
              return (
                <button
                  key={method.id}
                  onClick={() => {
                    setState(prev => ({ ...prev, authMethod: method.id as any }));
                    addLog(`Configured Authentication Method: ${method.label}`, 'system', 'info');
                  }}
                  disabled={isSimulating}
                  className={`py-2 px-2.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-2 ${
                    state.authMethod === method.id
                      ? 'bg-sky-500/10 border-sky-500 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{method.label}</span>
                </button>
              );
            })}
          </div>

          {/* Conditional Username/Password fields for Basic Auth */}
          {state.authMethod === 'basic' && (
            <div className="bg-slate-950/70 rounded-lg p-3 border border-slate-800 space-y-2 mt-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Simulated Users DB</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 font-mono block">Username</label>
                  <input
                    type="text"
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    disabled={isSimulating}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-mono block">Password</label>
                  <input
                    type="text"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    disabled={isSimulating}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 italic">
                Valid default is admin / password123
              </p>
            </div>
          )}
        </div>

        {/* SSL Termination Toggle */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              {state.sslTermination ? <Lock className="w-3.5 h-3.5 text-emerald-400" /> : <Unlock className="w-3.5 h-3.5 text-amber-500" />}
              TLS / SSL Termination
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5">Offload HTTPS decryption at proxy boundary</span>
          </div>
          <button
            onClick={() => {
              setState(prev => ({ ...prev, sslTermination: !prev.sslTermination }));
              addLog(`Toggled SSL Termination: ${!state.sslTermination ? 'ENABLED (Decrypting at proxy Edge)' : 'DISABLED (Passthrough / plaintext)'}`, 'system', 'info');
            }}
            disabled={isSimulating}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
              state.sslTermination ? 'bg-emerald-500' : 'bg-slate-800'
            }`}
          >
            <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 transform ${
              state.sslTermination ? 'translate-x-6' : 'translate-x-0'
            }`} />
          </button>
        </div>

        {/* Load Balancing Strategy Selection (Only if Reverse Proxy) */}
        {state.proxyType === 'reverse' && (
          <div className="space-y-2 border-t border-slate-800/80 pt-4">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              2. Load Balancing Algorithm
            </label>
            <select
              value={state.loadBalancerAlg}
              onChange={(e) => {
                setState(prev => ({ ...prev, loadBalancerAlg: e.target.value as any }));
                addLog(`Configured Routing Strategy: ${e.target.value.replace('-', ' ').toUpperCase()}`, 'system', 'info');
              }}
              disabled={isSimulating}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-medium"
            >
              <option value="round-robin">Round Robin (Alternating Nodes)</option>
              <option value="least-conn">Least Connections (Dynamic Load Routing)</option>
              <option value="ip-hash">IP Hash (Stable Session Client Pinning)</option>
            </select>

            {/* Simulated Server Management */}
            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-3 space-y-3 mt-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Backend Upstream Cluster Nodes</span>
              
              {/* Server 1 config */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${state.serverHealth.server1 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span className="text-xs font-mono font-medium text-slate-300">Server 1 (10.0.1.10)</span>
                </div>
                <div className="flex items-center gap-2">
                  {state.loadBalancerAlg === 'least-conn' ? (
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded">
                      {activeConnections.server1} Active Conn
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-500">Weight:</span>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={state.serverWeights.server1}
                        onChange={(e) => setState(prev => ({ ...prev, serverWeights: { ...prev.serverWeights, server1: parseInt(e.target.value) || 1 } }))}
                        disabled={isSimulating}
                        className="w-8 bg-slate-900 border border-slate-800 text-center rounded text-xs text-slate-300"
                      />
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setState(prev => ({ ...prev, serverHealth: { ...prev.serverHealth, server1: !prev.serverHealth.server1 } }));
                      addLog(`Server 1 status set to: ${!state.serverHealth.server1 ? 'HEALTHY (Online)' : 'OFFLINE'}`, 'system', 'warning');
                    }}
                    disabled={isSimulating}
                    className={`text-[10px] px-2 py-0.5 rounded font-mono transition-all ${
                      state.serverHealth.server1
                        ? 'bg-rose-950/40 text-rose-400 hover:bg-rose-950/80 border border-rose-900/50'
                        : 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950/80 border border-emerald-900/50'
                    }`}
                  >
                    {state.serverHealth.server1 ? 'Kill' : 'Revive'}
                  </button>
                </div>
              </div>

              {/* Server 2 config */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${state.serverHealth.server2 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span className="text-xs font-mono font-medium text-slate-300">Server 2 (10.0.1.11)</span>
                </div>
                <div className="flex items-center gap-2">
                  {state.loadBalancerAlg === 'least-conn' ? (
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded">
                      {activeConnections.server2} Active Conn
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-500">Weight:</span>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={state.serverWeights.server2}
                        onChange={(e) => setState(prev => ({ ...prev, serverWeights: { ...prev.serverWeights, server2: parseInt(e.target.value) || 1 } }))}
                        disabled={isSimulating}
                        className="w-8 bg-slate-900 border border-slate-800 text-center rounded text-xs text-slate-300"
                      />
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setState(prev => ({ ...prev, serverHealth: { ...prev.serverHealth, server2: !prev.serverHealth.server2 } }));
                      addLog(`Server 2 status set to: ${!state.serverHealth.server2 ? 'HEALTHY (Online)' : 'OFFLINE'}`, 'system', 'warning');
                    }}
                    disabled={isSimulating}
                    className={`text-[10px] px-2 py-0.5 rounded font-mono transition-all ${
                      state.serverHealth.server2
                        ? 'bg-rose-950/40 text-rose-400 hover:bg-rose-950/80 border border-rose-900/50'
                        : 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950/80 border border-emerald-900/50'
                    }`}
                  >
                    {state.serverHealth.server2 ? 'Kill' : 'Revive'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Client Request Parameters */}
        <div className="space-y-3 border-t border-slate-800/80 pt-4">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            3. Client Request Payload
          </label>

          <div className="flex space-x-2">
            <select
              value={requestMethod}
              onChange={(e) => setRequestMethod(e.target.value as any)}
              disabled={isSimulating}
              className="bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 py-2 px-2 focus:outline-none focus:border-sky-500 font-mono"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
            <input
              type="text"
              value={state.requestPath}
              onChange={(e) => setState(prev => ({ ...prev, requestPath: e.target.value }))}
              disabled={isSimulating}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 py-2 px-3 focus:outline-none focus:border-sky-500 font-mono"
              placeholder="/api/data"
            />
          </div>

          {/* Quick path presets */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => handlePresetPath('/api/users')}
              disabled={isSimulating}
              className="text-[10px] bg-slate-950 border border-slate-800 text-slate-400 hover:text-white px-2 py-1 rounded transition"
            >
              /api/users
            </button>
            <button
              onClick={() => handlePresetPath('/secure/dashboard')}
              disabled={isSimulating}
              className="text-[10px] bg-slate-950 border border-slate-800 text-slate-400 hover:text-white px-2 py-1 rounded transition"
            >
              /secure/dashboard
            </button>
            <button
              onClick={() => handlePresetPath('/download/file')}
              disabled={isSimulating}
              className="text-[10px] bg-slate-950 border border-slate-800 text-slate-400 hover:text-white px-2 py-1 rounded transition"
            >
              /download/file
            </button>
          </div>

          {/* Custom Headers builder */}
          <div className="space-y-2 mt-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Http Request Headers</span>
            
            <div className="max-h-24 overflow-y-auto space-y-1 bg-slate-950/40 p-2 rounded-lg border border-slate-800/60">
              {state.customHeaders.map((header, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-950 border border-slate-900 px-2 py-1 rounded text-[10px] font-mono">
                  <span className="text-slate-400">{header.key}:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sky-300 truncate max-w-[120px]">{header.value}</span>
                    <button
                      onClick={() => removeHeader(idx)}
                      disabled={isSimulating}
                      className="text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
              {state.customHeaders.length === 0 && (
                <span className="text-[10px] text-slate-600 block text-center">No custom headers defined.</span>
              )}
            </div>

            {/* Form to append a header */}
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Key (e.g. X-Agent)"
                value={headerKey}
                onChange={(e) => setHeaderKey(e.target.value)}
                disabled={isSimulating}
                className="w-1/2 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-sky-500 font-mono"
              />
              <input
                type="text"
                placeholder="Value"
                value={headerValue}
                onChange={(e) => setHeaderValue(e.target.value)}
                disabled={isSimulating}
                className="w-1/2 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-sky-500 font-mono"
              />
              <button
                onClick={addHeader}
                disabled={isSimulating}
                className="bg-slate-850 hover:bg-slate-800 text-slate-300 px-2 rounded border border-slate-700 focus:outline-none"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="pt-2">
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className={`w-full py-3 rounded-xl font-bold text-sm tracking-wider flex items-center justify-center gap-2 transition shadow-xl ${
              isSimulating
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50 animate-pulse'
                : 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white cursor-pointer active:scale-[0.98]'
            }`}
          >
            {isSimulating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Simulating Request...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run Network Simulation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Visual Workspace & Logs */}
      <div className="lg:col-span-8 flex flex-col space-y-6">
        
        {/* Dynamic Topology Node Visualization Map */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 relative overflow-hidden min-h-[320px] flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-3 flex gap-2">
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-slate-900 border border-slate-800/80 text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
              Active Topology Grid
            </span>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Micro-Architecture Pipeline
            </h4>
          </div>

          {/* Node Connections map container */}
          <div className="grid grid-cols-12 gap-2 items-center justify-center py-6 px-2 relative min-h-[160px]">
            {/* SVG underlying connectors path */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 select-none opacity-40">
              <defs>
                <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              
              {/* Lines bridging nodes */}
              {/* Client to Proxy */}
              <line x1="12%" y1="50%" x2="35%" y2="50%" stroke="#1e293b" strokeWidth="3" />
              
              {state.proxyType === 'reverse' ? (
                <>
                  {/* Proxy to LB */}
                  <line x1="45%" y1="50%" x2="62%" y2="50%" stroke="#1e293b" strokeWidth="3" />
                  {/* LB to Server 1 */}
                  <path d="M 68% 46% Q 75% 15% 82% 28%" fill="none" stroke="#1e293b" strokeWidth="3" />
                  {/* LB to Server 2 */}
                  <path d="M 68% 54% Q 75% 85% 82% 72%" fill="none" stroke="#1e293b" strokeWidth="3" />
                </>
              ) : (
                /* Forward Proxy to Destination Directly */
                <line x1="45%" y1="50%" x2="82%" y2="30%" stroke="#1e293b" strokeWidth="3" />
              )}

              {/* Glowing active packet animation path */}
              {isSimulating && (
                <>
                  {/* Step 0: Client to Proxy */}
                  {currentStep === 0 && (
                    <circle r="6" fill="url(#flowGrad)" className="shadow-lg">
                      <animateMotion dur="1.2s" repeatCount="indefinite" path="M 30,80 L 150,80" />
                    </circle>
                  )}
                  {/* Step 3: LB to Server 1 */}
                  {currentStep === 3 && selectedServer === 'server1' && (
                    <circle r="6" fill="url(#flowGrad)">
                      <animateMotion dur="1.2s" repeatCount="indefinite" path="M 300,80 C 340,60 380,40 430,40" />
                    </circle>
                  )}
                  {/* Step 3: LB to Server 2 */}
                  {currentStep === 3 && selectedServer === 'server2' && (
                    <circle r="6" fill="url(#flowGrad)">
                      <animateMotion dur="1.2s" repeatCount="indefinite" path="M 300,80 C 340,100 380,120 430,120" />
                    </circle>
                  )}
                </>
              )}
            </svg>

            {/* 1. Client Node */}
            <div className="col-span-3 flex flex-col items-center z-10">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 relative ${
                state.activeNode === 'client' 
                  ? 'bg-sky-500/20 border-2 border-sky-400 shadow-lg shadow-sky-500/20' 
                  : 'bg-slate-900 border border-slate-800'
              }`}>
                <User className={`w-6 h-6 ${state.activeNode === 'client' ? 'text-sky-400' : 'text-slate-400'}`} />
                {state.activeNode === 'client' && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-sky-400 rounded-full border-2 border-slate-950 flex items-center justify-center animate-pulse" />
                )}
              </div>
              <span className="text-[10px] font-semibold text-slate-300 font-mono mt-2">Client User</span>
              <span className="text-[9px] text-slate-500 font-mono">198.51.100.42</span>
            </div>

            {/* Gap Arrow */}
            <div className="col-span-1 flex items-center justify-center opacity-30">
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </div>

            {/* 2. Proxy Server Node */}
            <div className="col-span-3 flex flex-col items-center z-10">
              <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 relative ${
                state.activeNode === 'proxy' 
                  ? 'bg-indigo-500/20 border-2 border-indigo-400 shadow-lg shadow-indigo-500/20' 
                  : 'bg-slate-900 border border-slate-800'
              }`}>
                {/* Visual Lock overlay if TLS decryption is running */}
                {state.sslTermination && (
                  <div className="absolute top-1 right-1 bg-slate-950 border border-slate-800 p-0.5 rounded">
                    <Lock className="w-2.5 h-2.5 text-emerald-400" />
                  </div>
                )}
                <Cpu className={`w-6 h-6 ${state.activeNode === 'proxy' ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span className="text-[8px] font-mono px-1 py-0.5 bg-slate-950 border border-slate-800 text-slate-400 mt-1 uppercase">
                  {state.proxyType}
                </span>
                {state.activeNode === 'proxy' && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-indigo-400 rounded-full border-2 border-slate-950 animate-pulse" />
                )}
              </div>
              <span className="text-[10px] font-semibold text-slate-300 font-mono mt-2">Proxy Gateway</span>
              <span className="text-[9px] text-slate-500 font-mono">Port 3128 / 8080</span>
            </div>

            {/* Gap arrow or Load Balancer */}
            {state.proxyType === 'reverse' ? (
              <>
                <div className="col-span-1 flex items-center justify-center opacity-30">
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                </div>

                {/* 3. Load Balancer Node */}
                <div className="col-span-2 flex flex-col items-center z-10">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 relative ${
                    state.activeNode === 'lb' 
                      ? 'bg-violet-500/20 border-2 border-violet-400 shadow-lg shadow-violet-500/20' 
                      : 'bg-slate-900 border border-slate-800'
                  }`}>
                    <RefreshCw className={`w-5 h-5 ${state.activeNode === 'lb' ? 'text-violet-400 animate-spin-slow' : 'text-slate-400'}`} />
                  </div>
                  <span className="text-[9px] font-semibold text-slate-300 font-mono mt-2">Load Balancer</span>
                  <span className="text-[8px] text-indigo-400 font-mono uppercase bg-slate-900 border border-slate-800 px-1 mt-0.5">
                    {state.loadBalancerAlg === 'round-robin' ? 'RR' : state.loadBalancerAlg === 'least-conn' ? 'LC' : 'HASH'}
                  </span>
                </div>
              </>
            ) : (
              <div className="col-span-3" />
            )}

            {/* 4. Downstream Web Servers cluster stack */}
            <div className="col-span-2 flex flex-col space-y-3 items-center z-10 justify-center">
              
              {/* Target Server 1 */}
              <div className="flex flex-col items-center">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${
                  !state.serverHealth.server1 
                    ? 'bg-rose-950/20 border border-rose-900 opacity-40' 
                    : state.activeNode === 'server1'
                    ? 'bg-emerald-500/20 border-2 border-emerald-400 shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-900 border border-slate-800'
                }`}>
                  {!state.serverHealth.server1 ? (
                    <WifiOff className="w-4 h-4 text-rose-500" />
                  ) : (
                    <Database className={`w-4 h-4 ${state.activeNode === 'server1' ? 'text-emerald-400' : 'text-slate-400'}`} />
                  )}
                </div>
                <span className="text-[9px] font-mono font-medium text-slate-400 mt-1">Server 1</span>
              </div>

              {/* Target Server 2 (Only render if Reverse Proxy is selected) */}
              {state.proxyType === 'reverse' && (
                <div className="flex flex-col items-center">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 relative ${
                    !state.serverHealth.server2 
                      ? 'bg-rose-950/20 border border-rose-900 opacity-40' 
                      : state.activeNode === 'server2'
                      ? 'bg-emerald-500/20 border-2 border-emerald-400 shadow-lg shadow-emerald-500/20'
                      : 'bg-slate-900 border border-slate-800'
                  }`}>
                    {!state.serverHealth.server2 ? (
                      <WifiOff className="w-4 h-4 text-rose-500" />
                    ) : (
                      <Database className={`w-4 h-4 ${state.activeNode === 'server2' ? 'text-emerald-400' : 'text-slate-400'}`} />
                    )}
                  </div>
                  <span className="text-[9px] font-mono font-medium text-slate-400 mt-1">Server 2</span>
                </div>
              )}
            </div>
          </div>

          {/* Inline header inspection table block */}
          <div className="border-t border-slate-900 pt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase mb-1">Egress from Client</span>
              <div className="bg-slate-950 p-2 border border-slate-900 rounded-lg min-h-[44px] max-h-24 overflow-y-auto">
                {clientHeadersSent.length > 0 ? (
                  clientHeadersSent.map((h, idx) => (
                    <div key={idx} className="text-[8px] font-mono text-slate-400 truncate" title={`${h.key}: ${h.value}`}>
                      <span className="text-sky-400">{h.key}</span>: {h.value}
                    </div>
                  ))
                ) : (
                  <span className="text-[8px] text-slate-700 italic font-mono">Waiting...</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase mb-1">Ingress at Proxy</span>
              <div className="bg-slate-950 p-2 border border-slate-900 rounded-lg min-h-[44px] max-h-24 overflow-y-auto">
                {proxyHeadersReceived.length > 0 ? (
                  proxyHeadersReceived.map((h, idx) => (
                    <div key={idx} className="text-[8px] font-mono text-slate-400 truncate" title={`${h.key}: ${h.value}`}>
                      <span className="text-indigo-400">{h.key}</span>: {h.value}
                    </div>
                  ))
                ) : (
                  <span className="text-[8px] text-slate-700 italic font-mono">Waiting...</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase mb-1">Enriched by Proxy</span>
              <div className="bg-slate-950 p-2 border border-slate-900 rounded-lg min-h-[44px] max-h-24 overflow-y-auto">
                {proxyHeadersSent.length > 0 ? (
                  proxyHeadersSent.map((h, idx) => (
                    <div key={idx} className="text-[8px] font-mono text-slate-400 truncate" title={`${h.key}: ${h.value}`}>
                      <span className="text-emerald-400">{h.key}</span>: {h.value}
                    </div>
                  ))
                ) : (
                  <span className="text-[8px] text-slate-700 italic font-mono">Waiting...</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-[9px] font-mono text-slate-500 block uppercase mb-1">Ingress at Web Server</span>
              <div className="bg-slate-950 p-2 border border-slate-900 rounded-lg min-h-[44px] max-h-24 overflow-y-auto">
                {serverHeadersReceived.length > 0 ? (
                  serverHeadersReceived.map((h, idx) => (
                    <div key={idx} className="text-[8px] font-mono text-slate-400 truncate" title={`${h.key}: ${h.value}`}>
                      <span className="text-violet-400">{h.key}</span>: {h.value}
                    </div>
                  ))
                ) : (
                  <span className="text-[8px] text-slate-700 italic font-mono">Waiting...</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Client Response Viewer & Real-Time Log Console */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Response payload viewer */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between h-[300px]">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  HTTP Client Response Output
                </span>
                {responseCode !== null && (
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                    responseCode >= 200 && responseCode < 300 
                      ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-900' 
                      : responseCode === 407 
                      ? 'bg-amber-950/80 text-amber-400 border border-amber-900'
                      : 'bg-rose-950/80 text-rose-400 border border-rose-900'
                  }`}>
                    HTTP {responseCode}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-500">
                This pane displays the final headers decrypted and body returned to the client terminal.
              </p>
            </div>

            <div className="flex-1 my-3 bg-slate-950 rounded-lg p-3 border border-slate-800 font-mono text-[11px] leading-relaxed text-slate-300 overflow-y-auto whitespace-pre">
              {responseBody ? (
                responseBody
              ) : (
                <span className="text-slate-600 block text-center pt-16">
                  {isSimulating ? 'Awaiting response byte buffers...' : 'Trigger a simulation above to capture HTTP packets.'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
              <span>Response encoding: gzip/deflate over TLSv1.3</span>
            </div>
          </div>

          {/* Terminal Logs console */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between h-[300px]">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Diagnostic Log Console
                </span>
                <button
                  onClick={clearLogs}
                  className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear Console
                </button>
              </div>
              <p className="text-[10px] text-slate-500">
                Live monitoring logs tracing request header mutation, SSL termination, and balancer choices.
              </p>
            </div>

            <div className="flex-1 my-3 bg-slate-950 rounded-lg p-3 border border-slate-800 font-mono text-[10px] leading-relaxed overflow-y-auto flex flex-col-reverse space-y-y space-y-reverse">
              {logs.length > 0 ? (
                logs.map((log) => {
                  let badgeColor = 'text-slate-500';
                  if (log.source === 'client') badgeColor = 'text-sky-400';
                  if (log.source === 'proxy') badgeColor = 'text-indigo-400';
                  if (log.source === 'server1' || log.source === 'server2') badgeColor = 'text-emerald-400';

                  let msgColor = 'text-slate-300';
                  if (log.type === 'error') msgColor = 'text-rose-400 font-semibold';
                  if (log.type === 'warning') msgColor = 'text-amber-400';
                  if (log.type === 'success') msgColor = 'text-emerald-300';

                  return (
                    <div key={log.id} className="border-b border-slate-900/50 py-1 flex items-start space-x-2">
                      <span className="text-slate-600 shrink-0 select-none">[{log.timestamp}]</span>
                      <span className={`${badgeColor} uppercase shrink-0 font-bold tracking-wide text-[9px]`}>
                        {log.source}:
                      </span>
                      <span className={msgColor}>{log.message}</span>
                    </div>
                  );
                })
              ) : (
                <span className="text-slate-600 block text-center pt-16">
                  Terminal is quiet. Logs will stream in real-time.
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              <span>Real-time logger stream active</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
