import React, { useState, useEffect, useRef } from 'react';
import { 
  Rocket, 
  Wifi, 
  WifiOff, 
  Server, 
  AlertTriangle, 
  Activity, 
  Layers, 
  ShieldCheck, 
  Zap, 
  Terminal, 
  CheckCircle,
  ArrowRight,
  RefreshCw,
  Database,
  Globe,
  Cpu,
  Monitor
} from 'lucide-react';

// --- Components ---

const Badge = ({ children, color = "blue" }) => {
  const colors = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    amber: "bg-amber-100 text-amber-800",
    purple: "bg-purple-100 text-purple-800",
    red: "bg-red-100 text-red-800",
    stone: "bg-stone-100 text-stone-800",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
};

const Button = ({ children, onClick, variant = "primary", className = "", icon: Icon }) => {
  const baseStyle = "inline-flex items-center justify-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200";
  const variants = {
    primary: "border-transparent text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500",
    secondary: "border-stone-300 text-stone-700 bg-white hover:bg-stone-50 focus:ring-indigo-500",
    danger: "border-transparent text-white bg-red-600 hover:bg-red-700 focus:ring-red-500",
    purple: "border-transparent text-white bg-purple-600 hover:bg-purple-700 focus:ring-purple-500",
  };

  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon className="mr-2 h-4 w-4" />}
      {children}
    </button>
  );
};

// --- Custom Simple Line Chart (SVG) ---
const SimpleLineChart = ({ data, height = 200 }) => {
  const max = Math.max(...data, 5);
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (val / max) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full relative" style={{ height: `${height}px` }}>
      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
        {[0, 25, 50, 75, 100].map(y => (
          <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#E5E7EB" strokeWidth="0.5" />
        ))}
        <polyline
          fill="none"
          stroke="#4F46E5"
          strokeWidth="2"
          points={points}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon
          fill="rgba(79, 70, 229, 0.1)"
          points={`0,100 ${points} 100,100`}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute top-2 right-2 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded shadow">
        {data[data.length - 1]} RPS
      </div>
    </div>
  );
};

export default function NexliDocs() {
  // --- Simulator State ---
  const [queue, setQueue] = useState([]);
  const [processing, setProcessing] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [serverHealthy, setServerHealthy] = useState(true);
  const [trafficData, setTrafficData] = useState(Array(30).fill(0));
  
  // UI State
  const [copied, setCopied] = useState(false);

  // Config Builder State
  const [config, setConfig] = useState({
    url: 'https://github.com/hmzatayab',
    concurrency: 5,
    retries: 3,
    offline: true,
    rlMax: 10,
    rlMs: 2000,
    adapter: 'fetch',
    offlineLimit: 20,
    retryCodes: '500, 503',
    debug: false
  });

  // Refs for loop
  const queueRef = useRef(queue);
  const processingRef = useRef(processing);
  const isOnlineRef = useRef(isOnline);
  const serverHealthyRef = useRef(serverHealthy);
  
  // Sync refs
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { processingRef.current = processing; }, [processing]);
  useEffect(() => { isOnlineRef.current = isOnline; }, [isOnline]);
  useEffect(() => { serverHealthyRef.current = serverHealthy; }, [serverHealthy]);

  // --- Copy Logic ---
  const handleCopy = () => {
    navigator.clipboard.writeText('npm install nexli');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- Simulator Logic ---
  const addRequest = (priority = 1, type = 'normal') => {
    const newReq = {
      id: Math.random().toString(36).substr(2, 5),
      priority,
      type,
      status: 'pending',
      timestamp: Date.now()
    };
    
    setQueue(prev => {
      const updated = [...prev, newReq];
      return updated.sort((a, b) => b.priority - a.priority);
    });
  };

  const processQueue = () => {
    const concurrencyLimit = 3;
    const currentProcessing = processingRef.current;
    const currentQueue = queueRef.current;
    const online = isOnlineRef.current;

    // Move from Queue to Processing
    if (online && currentProcessing.length < concurrencyLimit && currentQueue.length > 0) {
      const availableSlots = concurrencyLimit - currentProcessing.length;
      const toProcess = currentQueue.slice(0, availableSlots);
      const remainingQueue = currentQueue.slice(availableSlots);

      setQueue(remainingQueue);
      
      const processingWithStatus = toProcess.map(req => ({...req, status: 'processing'}));
      setProcessing(prev => [...prev, ...processingWithStatus]);

      // Simulate API call duration
      processingWithStatus.forEach(req => {
        setTimeout(() => {
          completeRequest(req);
        }, 1500 + Math.random() * 1000);
      });
    }
  };

  const completeRequest = (req) => {
    setProcessing(prev => prev.filter(r => r.id !== req.id));
    
    // Update Traffic Chart (Simplified)
    setTrafficData(prev => {
      const newData = [...prev];
      newData.shift();
      newData.push(newData[newData.length - 1] + 1); 
      if(Math.random() > 0.8) newData[newData.length - 1] = 0;
      return newData;
    });

    if (serverHealthyRef.current) {
      setCompleted(prev => [{ ...req, status: 'success' }, ...prev].slice(0, 10));
    } else {
      // Retry Logic
      setQueue(prev => [{ ...req, status: 'retrying', type: 'retry' }, ...prev]);
    }
  };

  // Game Loop
  useEffect(() => {
    const interval = setInterval(() => {
      processQueue();
      // Drift the chart left
      setTrafficData(prev => {
        const newData = [...prev.slice(1), Math.max(0, prev[29] - 1)]; 
        return newData;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);


  // --- Render ---

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-indigo-100 selection:text-indigo-800">
      
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <Rocket className="h-6 w-6 text-indigo-600" />
              <span className="text-xl font-bold bg-clip-text text-transparent bg-linear-to-r from-indigo-600 to-purple-600">
                Nexli
              </span>
            </div>
            <div className="hidden md:flex space-x-8">
              {['Simulator', 'Use Cases', 'Config'].map((item) => (
                <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`} className="text-sm font-medium text-stone-500 hover:text-indigo-600 transition-colors">
                  {item}
                </a>
              ))}
            </div>
            <div className="flex items-center space-x-2">
              <Badge color="blue">v1.1.0</Badge>
              <a href="https://github.com/hmzatayab/nexli" target="_blank" rel="noreferrer" className="p-2 text-stone-400 hover:text-stone-900 transition-colors">
                <span className="sr-only">GitHub</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="lg:grid lg:grid-cols-2 lg:gap-24 items-center">
            <div className="mb-12 lg:mb-0">
              <div className="inline-flex items-center space-x-2 bg-indigo-50 rounded-full px-3 py-1 mb-6 border border-indigo-100">
                <span className="flex h-2 w-2 rounded-full bg-indigo-600"></span>
                <span className="text-sm font-medium text-indigo-800">
                    Ready for Production
                  </span>
              </div>
              <h1 className="text-5xl font-extrabold text-stone-900 tracking-tight sm:text-6xl mb-6">
                API Management <br />
                <span className="text-transparent bg-clip-text bg-linear-to-br from-indigo-600 to-purple-600">
                  On Autopilot.
                </span>
              </h1>
              <p className="text-xl text-stone-500 mb-8 max-w-lg">
                Nexli is a 5kb framework-agnostic wrapper that handles the hard stuff: <span className="text-stone-900 font-semibold">Offline Sync, Smart Retries, and Queuing</span>.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                {/* Click to Copy */}
                <div 
                  onClick={handleCopy}
                  className="relative group cursor-pointer active:scale-95 transition-transform"
                  title="Click to Copy"
                >
                  <div className="absolute -inset-0.5 bg-linear-to-r from-indigo-600 to-purple-600 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-200"></div>
                  <div className="relative flex items-center bg-stone-900 rounded-lg px-6 py-4">
                    <Terminal className="text-stone-400 mr-3 h-5 w-5" />
                    <code className="text-stone-100 font-mono text-sm">npm install nexli</code>
                    <div className="ml-4 h-4 w-4 relative">
                      <CheckCircle className={`absolute inset-0 text-green-500 transition-opacity duration-300 ${copied ? 'opacity-100' : 'opacity-0'}`} />
                      <div className={`absolute inset-0 text-stone-500 text-xs transition-opacity duration-300 ${copied ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}`}>Copy</div>
                    </div>
                  </div>
                  {copied && <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-stone-800 text-white text-xs py-1 px-2 rounded">Copied!</div>}
                </div>
                <a href="https://github.com/hmzatayab/nexli" target="_blank" rel="noreferrer">
                <Button variant="secondary" className="px-8 py-4" icon={ArrowRight}>Read Docs</Button>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-6 border-t border-stone-200 pt-8">
                <div>
                  <div className="text-2xl font-bold text-stone-900">100%</div>
                  <div className="text-sm text-stone-500">Type-Safe</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-stone-900">&lt;17.4kb</div>
                  <div className="text-sm text-stone-500">Minified</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-stone-900">One</div>
                  <div className="text-sm text-stone-500">Dependencies</div>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-50 rounded-3xl transform rotate-3 scale-105 opacity-50"></div>
              <div className="relative bg-white border border-stone-200 shadow-xl rounded-2xl p-8">
                <h3 className="text-lg font-bold text-stone-800 mb-6 flex items-center">
                  <Activity className="mr-2 text-indigo-500" /> Live Capabilities
                </h3>
                <div className="space-y-4">
                  {[
                    { icon: ShieldCheck, color: "text-green-600", bg: "bg-green-50", title: "Smart Retries", desc: "Auto-retry on 500/503 errors" },
                    { icon: WifiOff, color: "text-blue-600", bg: "bg-blue-50", title: "Offline Sync", desc: "Persists requests to LocalStorage" },
                    { icon: Zap, color: "text-amber-600", bg: "bg-amber-50", title: "Rate Limiting", desc: "Prevents API flooding" },
                    { icon: Layers, color: "text-purple-600", bg: "bg-purple-50", title: "Priority Queue", desc: "Critical requests jump the line" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start p-3 hover:bg-stone-50 rounded-lg transition-colors">
                      <div className={`shrink-0 h-10 w-10 flex items-center justify-center rounded-lg ${item.bg} ${item.color}`}>
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-stone-900">{item.title}</p>
                        <p className="text-xs text-stone-500">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simulator Section */}
      <section id="simulator" className="py-20 bg-stone-100 border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-base font-semibold text-indigo-600 tracking-wide uppercase">Interactive Demo</h2>
            <p className="mt-2 text-3xl font-extrabold text-stone-900 sm:text-4xl">See Nexli in Action</p>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-stone-500">
              Simulate network chaos. Toggle offline mode or server errors to see how the queue handles it.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Control Panel */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
                <h3 className="text-lg font-bold text-stone-900 mb-6 flex items-center">
                  <Terminal className="mr-2 h-5 w-5 text-stone-400" /> Controls
                </h3>
                
                <div className="space-y-4">
                  <Button onClick={() => addRequest(1)} className="w-full justify-between" icon={Layers}>
                    <span>Add Request</span>
                    <span className="text-indigo-200 text-xs font-mono">Prio: Low</span>
                  </Button>
                  <Button onClick={() => addRequest(10, 'critical')} variant="purple" className="w-full justify-between" icon={Zap}>
                    <span>Critical Log</span>
                    <span className="text-purple-200 text-xs font-mono">Prio: High</span>
                  </Button>

                  <div className="pt-6 border-t border-stone-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {isOnline ? <Wifi className="h-5 w-5 text-green-500 mr-2" /> : <WifiOff className="h-5 w-5 text-red-500 mr-2" />}
                        <span className="text-sm font-medium text-stone-700">Network</span>
                      </div>
                      <button 
                        onClick={() => setIsOnline(!isOnline)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isOnline ? 'bg-green-500' : 'bg-stone-300'}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isOnline ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {serverHealthy ? <Server className="h-5 w-5 text-green-500 mr-2" /> : <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />}
                        <span className="text-sm font-medium text-stone-700">Server API</span>
                      </div>
                      <button 
                        onClick={() => setServerHealthy(!serverHealthy)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${serverHealthy ? 'bg-green-500' : 'bg-red-400'}`}
                      >
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${serverHealthy ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Mini Card */}
              <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
                <h4 className="text-sm font-medium text-stone-500 uppercase tracking-wider mb-4">Live Throughput</h4>
                <SimpleLineChart data={trafficData} height={100} />
              </div>
            </div>

            {/* Visualizer */}
            <div className="lg:col-span-8">
              <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 h-full flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-stone-900">Request Lifecycle</h3>
                  <div className="flex gap-2 text-xs">
                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-indigo-500 mr-1"></span> Normal</span>
                    <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-purple-500 mr-1"></span> Critical</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                  {/* Column 1: Queue */}
                  <div className={`rounded-lg p-4 border transition-colors duration-300 flex flex-col ${isOnline ? 'bg-stone-50 border-stone-200' : 'bg-amber-50 border-amber-200'}`}>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-stone-700 flex items-center">
                        <Layers className="h-4 w-4 mr-2" /> Queue ({queue.length})
                      </h4>
                      {!isOnline && <Badge color="amber">Stored Offline</Badge>}
                    </div>
                    <div className="space-y-2 overflow-y-auto max-h-[400px] flex-1">
                      {queue.length === 0 && <div className="text-center text-stone-400 text-sm py-8 italic">Queue Empty</div>}
                      {queue.map(req => (
                        <div key={req.id} className="bg-white p-3 rounded shadow-sm border border-stone-100 flex justify-between items-center animate-in slide-in-from-left duration-300">
                          <div className="flex items-center">
                            {req.type === 'retry' && <RefreshCw className="h-3 w-3 text-orange-500 mr-2 animate-spin" />}
                            <span className="font-mono text-xs text-stone-500">#{req.id}</span>
                          </div>
                          <Badge color={req.type === 'critical' ? 'purple' : 'stone'}>Prio {req.priority}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 2: Processing */}
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100 flex flex-col">
                    <h4 className="font-semibold text-indigo-900 mb-4 flex items-center">
                      <Activity className="h-4 w-4 mr-2" /> Processing
                    </h4>
                    <div className="space-y-2 overflow-y-auto max-h-[400px] flex-1">
                       {processing.map(req => (
                        <div key={req.id} className="bg-white p-3 rounded shadow-sm border-l-4 border-indigo-500 flex justify-between items-center animate-pulse">
                          <span className="font-mono text-xs text-stone-500">#{req.id}</span>
                          <span className="text-xs text-indigo-600 font-medium">Sending...</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: Completed */}
                  <div className="bg-green-50 rounded-lg p-4 border border-green-100 flex flex-col">
                    <h4 className="font-semibold text-green-900 mb-4 flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" /> Completed
                    </h4>
                    <div className="space-y-2 overflow-y-auto max-h-[400px] flex-1">
                      {completed.map(req => (
                        <div key={req.id} className="bg-white p-3 rounded shadow-sm border border-green-100 flex justify-between items-center opacity-75">
                          <span className="font-mono text-xs text-stone-500">#{req.id}</span>
                          <span className="text-xs text-green-600 font-bold">200 OK</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section (Added Back) */}
      <section id="use-cases" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-extrabold text-stone-900">Where Should You Use Nexli?</h2>
                <p className="mt-4 text-lg text-stone-500">Optimized for both Frontend stability and Backend reliability.</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Frontend Card */}
                <div className="bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="p-8">
                        <div className="flex items-center mb-4">
                            <Monitor className="h-8 w-8 text-indigo-600 mr-3" />
                            <h3 className="text-2xl font-bold text-stone-900">Frontend (React, Vue)</h3>
                        </div>
                        <Badge color="green">Highly Recommended</Badge>
                        <p className="mt-4 text-stone-600">
                            Perfect for SPAs where network connectivity is unpredictable and user actions can flood the API.
                        </p>
                        <ul className="mt-6 space-y-3">
                            <li className="flex items-center">
                                <WifiOff className="h-4 w-4 text-indigo-500 mr-2" />
                                <span className="text-stone-700 text-sm"><strong>Offline Sync:</strong> Saves to LocalStorage automatically.</span>
                            </li>
                            <li className="flex items-center">
                                <Zap className="h-4 w-4 text-indigo-500 mr-2" />
                                <span className="text-stone-700 text-sm"><strong>Rate Limiting:</strong> Prevents UI spam.</span>
                            </li>
                            <li className="flex items-center">
                                <Globe className="h-4 w-4 text-indigo-500 mr-2" />
                                <span className="text-stone-700 text-sm"><strong>Fetch Adapter:</strong> Native browser standard.</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Backend Card */}
                <div className="bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="p-8">
                        <div className="flex items-center mb-4">
                            <Database className="h-8 w-8 text-stone-600 mr-3" />
                            <h3 className="text-2xl font-bold text-stone-900">Backend (Node.js)</h3>
                        </div>
                        <Badge color="stone">Viable</Badge>
                        <p className="mt-4 text-stone-600">
                            Useful for communicating with third-party services that require strict concurrency or robust retry logic.
                        </p>
                        <ul className="mt-6 space-y-3">
                            <li className="flex items-center">
                                <ShieldCheck className="h-4 w-4 text-stone-500 mr-2" />
                                <span className="text-stone-700 text-sm"><strong>Smart Retries:</strong> Handles 5xx errors gracefully.</span>
                            </li>
                            <li className="flex items-center">
                                <Cpu className="h-4 w-4 text-stone-500 mr-2" />
                                <span className="text-stone-700 text-sm"><strong>Queueing:</strong> Controls outbound concurrency.</span>
                            </li>
                            <li className="flex items-center opacity-50">
                                <span className="text-stone-400 mr-2">✗</span>
                                <span className="text-stone-400 text-sm">Offline Sync not available (No LocalStorage).</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* Config Builder Section */}
      <section id="config" className="py-20 bg-stone-900 text-stone-300">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-end">
      {/* --- LEFT COLUMN: FORM CONTROLS --- */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight mb-4">Initialize in Seconds</h2>
        <p className="text-lg text-stone-400 mb-8">
          Customize your client behavior visually, then copy the generated code directly into your project.
        </p>

        <form className="space-y-6 bg-stone-800 p-6 rounded-xl border border-stone-700">
          
          {/* Base URL Input */}
          <div>
            <label className="block text-sm font-medium text-stone-300 mb-2">Base URL</label>
            <input 
              type="text" 
              value={config.url}
              onChange={(e) => setConfig({...config, url: e.target.value})}
              className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2" 
            />
          </div>

          {/* NEW: Debug Mode Toggle */}
          <div className="flex items-center justify-between p-3 bg-stone-900 rounded-lg border border-stone-700">
            <div>
              <label className="block text-sm font-medium text-white">Debug Mode</label>
              <p className="text-xs text-stone-500">Enable detailed logs in console</p>
            </div>
            <button 
                type="button"
                onClick={() => setConfig({...config, debug: !config.debug})}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${config.debug ? 'bg-indigo-600' : 'bg-stone-600'}`}
            >
                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${config.debug ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Concurrency & Adapter */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">Concurrency</label>
              <input 
                type="number" 
                value={config.concurrency}
                onChange={(e) => setConfig({...config, concurrency: parseInt(e.target.value)})}
                className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">Adapter</label>
              <select
                value={config.adapter}
                onChange={(e) => setConfig({...config, adapter: e.target.value})}
                className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2"
              >
                <option value="fetch">Fetch (Default)</option>
                <option value="axios">Axios</option>
              </select>
            </div>
          </div>

          {/* Retries */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">Max Retries</label>
              <input 
                type="number" 
                value={config.retries}
                onChange={(e) => setConfig({...config, retries: parseInt(e.target.value)})}
                className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2" 
              />
            </div>
            <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">Retry Codes</label>
                <input 
                  type="text" 
                  value={config.retryCodes}
                  onChange={(e) => setConfig({...config, retryCodes: e.target.value})}
                  className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2" 
              />
            </div>
          </div>

          {/* Rate Limit Inputs */}
          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-stone-700">
            <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">Max Requests</label>
                <div className="relative">
                  <input 
                      type="number" 
                      value={config.rlMax}
                      onChange={(e) => setConfig({...config, rlMax: parseInt(e.target.value)})}
                      className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2" 
                  />
                  <span className="absolute right-3 top-2 text-xs text-stone-500">reqs</span>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">Time Window</label>
                <div className="relative">
                  <input 
                      type="number" 
                      value={config.rlMs}
                      onChange={(e) => setConfig({...config, rlMs: parseInt(e.target.value)})}
                      className="block w-full bg-stone-900 border-stone-600 rounded-md shadow-sm text-white focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-4 py-2" 
                  />
                  <span className="absolute right-3 top-2 text-xs text-stone-500">ms</span>
                </div>
            </div>
          </div>

          {/* Offline Sync Toggle */}
          <div className="flex items-center justify-between p-4 bg-stone-900 rounded-lg border border-stone-700">
            <div className="flex-1">
              <label className="block text-sm font-medium text-white">Offline Sync</label>
              <p className="text-xs text-stone-500">Requires Browser LocalStorage</p>
            </div>
            <div className="flex items-center space-x-4">
                {config.offline && (
                    <div className="flex items-center">
                      <span className="text-xs text-stone-400 mr-2">Limit:</span>
                      <input 
                        type="number" 
                        value={config.offlineLimit}
                        onChange={(e) => setConfig({...config, offlineLimit: parseInt(e.target.value)})}
                        className="w-16 bg-stone-800 border border-stone-600 rounded text-xs text-white px-2 py-1 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                )}
              <button 
                  type="button"
                  onClick={() => setConfig({...config, offline: !config.offline})}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${config.offline ? 'bg-indigo-600' : 'bg-stone-600'}`}
              >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${config.offline ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* --- RIGHT COLUMN: CODE PREVIEW --- */}
      <div className="mt-12 lg:mt-0">
        <div className="relative rounded-xl bg-black p-8 shadow-2xl border border-stone-800 font-mono text-sm leading-relaxed overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-10 bg-stone-800 flex items-center px-4 space-x-2 border-b border-stone-700">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-4 text-xs text-stone-500">apiClient.ts</span>
          </div>
          <div className="pt-8 text-green-400">
            <span className="text-purple-400">import</span> {`{ ApiClient }`} <span className="text-purple-400">from</span> <span className="text-yellow-300">'nexli'</span>;
            {config.adapter === 'axios' && <><br /><span className="text-purple-400">import</span> axios <span className="text-purple-400">from</span> <span className="text-yellow-300">'axios'</span>;</>}
            <br /><br />
            <span className="text-purple-400">const</span> api = <span className="text-blue-400">new</span> <span className="text-yellow-300">ApiClient</span>({`{`}
            
            {/* Base URL */}
            <br />&nbsp;&nbsp;baseUrl: <span className="text-yellow-300">'{config.url}'</span>,
            
            {/* NEW: Debug Line Added Here */}
            <br />&nbsp;&nbsp;debug: <span className="text-blue-400">{config.debug.toString()}</span>,

            {config.adapter === 'axios' && (
              <>
              <br />&nbsp;&nbsp;adapter: <span className="text-yellow-300">"axios"</span>,
              <br />&nbsp;&nbsp;adapters: {`{`}
              <br />&nbsp;&nbsp;&nbsp;&nbsp;axios: axios,
              <br />&nbsp;&nbsp;{`}`},
              </>
            )}

            <br />&nbsp;&nbsp;queue: {`{`} concurrency: <span className="text-blue-400">{config.concurrency}</span> {`}`},
            
            <br />&nbsp;&nbsp;rateLimit: {`{`}
            <br />&nbsp;&nbsp;&nbsp;&nbsp;maxRequests: <span className="text-blue-400">{config.rlMax}</span>,
            <br />&nbsp;&nbsp;&nbsp;&nbsp;perMilliseconds: <span className="text-blue-400">{config.rlMs}</span>
            <br />&nbsp;&nbsp;{`}`},
            
            <br />&nbsp;&nbsp;retry: {`{`} 
            <br />&nbsp;&nbsp;&nbsp;&nbsp;maxAttempts: <span className="text-blue-400">{config.retries}</span>,
            <br />&nbsp;&nbsp;&nbsp;&nbsp;statusCodes: <span className="text-blue-400">[{config.retryCodes}]</span>
            <br />&nbsp;&nbsp;{`}`},
            
            <br />&nbsp;&nbsp;offline: {`{`}
            <br />&nbsp;&nbsp;&nbsp;&nbsp;enabled: <span className="text-blue-400">{config.offline.toString()}</span>,
            <br />&nbsp;&nbsp;&nbsp;&nbsp;storageKey: <span className="text-yellow-300">'nexli_queue'</span>,
            <br />&nbsp;&nbsp;&nbsp;&nbsp;limit: <span className="text-blue-400">{config.offlineLimit}</span>
            <br />&nbsp;&nbsp;{`}`}
            <br />{`}`});
            <br /><span className="text-purple-400">export default</span> <span className="text-yellow-300">api</span>;
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            <Rocket className="h-6 w-6 text-indigo-600 mr-2" />
            <span className="font-bold text-stone-900">Nexli</span>
            <span className="ml-2 text-sm text-stone-500">© 2025 Hamza Tayyab</span>
          </div>
          <div className="flex space-x-6">
            <a href="https://github.com/hmzatayab" className="text-stone-400 hover:text-indigo-600 transition-colors">GitHub</a>
            <a href="https://www.npmjs.com/~hamzatayab" className="text-stone-400 hover:text-indigo-600 transition-colors">NPM</a>
            <a href="https://linktr.ee/hm.za" className="text-stone-400 hover:text-indigo-600 transition-colors">Portfolio</a>
          </div>
        </div>
      </footer>
    </div>
  );
}