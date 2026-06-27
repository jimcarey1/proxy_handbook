import { DocSection } from '../types';

export const DOC_SECTIONS: DocSection[] = [
  {
    id: 'intro',
    title: '1. Proxy Fundamentals',
    icon: 'Network',
    articles: [
      {
        id: 'what-is-proxy',
        title: 'What is a Proxy Server?',
        subtitle: 'The intermediary in network communications',
        description: 'Understand the core definition, architecture, and role of a proxy server in modern networking environments.',
        content: [
          'A proxy server is an intermediary server that acts as a gateway between a client (such as a browser or application) and the destination server (the internet resource being requested). Instead of connecting directly to the destination server, the client sends its request to the proxy server, which then evaluates, modifies (if necessary), and forwards the request on behalf of the client.',
          'Proxies operate at different layers of the OSI model. Most commonly, HTTP proxies operate at the Application Layer (Layer 7), allowing them to inspect headers, cookies, and URI paths. SOCKS proxies, on the other hand, operate at the Session Layer (Layer 5) and are agnostic to the upper-level protocol, routing raw TCP and UDP packets without inspecting application payloads.',
          'By acting as a buffer, proxies provide critical benefits, including enhanced privacy (hiding client IP addresses), caching (reducing response times and bandwidth consumption), content filtering (blocking malicious sites), and deep auditing of network traffic.'
        ],
        keyConcepts: [
          'Intermediation: The proxy breaks the direct TCP connection between the client and destination.',
          'Anonymity: The destination server sees the proxy’s IP address, not the client’s IP address.',
          'OSI Layers: Layer 7 (HTTP/HTTPS) vs. Layer 5 (SOCKS) proxies determine inspection depth.',
          'Caching: Storing local copies of static resources to optimize latency.'
        ],
        diagramType: 'forward-proxy'
      },
      {
        id: 'forward-vs-reverse',
        title: 'Forward vs. Reverse Proxies',
        subtitle: 'Contrasting the two directions of proxying',
        description: 'Learn the architectural, functional, and security differences between client-facing Forward Proxies and server-facing Reverse Proxies.',
        content: [
          'The fundamental difference between a forward proxy and a reverse proxy lies in WHICH side they represent in a network transaction.',
          'A Forward Proxy (often simply called a "proxy") acts on behalf of the CLIENTS. It sits between a group of clients (usually on an internal private network) and the external internet. Whenever a client requests an internet resource, the forward proxy intercept and forwards it. It is used to enforce corporate security policies, block unauthorized websites, cache external resources, and mask client identities.',
          'A Reverse Proxy acts on behalf of the SERVERS. It sits in front of one or more backend web servers (origins) and intercepts requests from clients on the external internet. To the client, the reverse proxy appears as the origin server itself. It is used for load balancing, SSL/TLS termination, DDoS mitigation, caching dynamic API responses, and centralizing security policies.'
        ],
        keyConcepts: [
          'Forward Proxy protects and services Clients (inside looking out).',
          'Reverse Proxy protects and services Web Servers (outside looking in).',
          'Client Awareness: Clients explicitly configure a forward proxy. Clients are completely unaware they are talking to a reverse proxy.',
          'Use Case Forward: Corporate firewall, parental controls, VPN-like privacy.',
          'Use Case Reverse: Load balancing, SSL decryption, web application firewall (WAF).'
        ],
        diagramType: 'reverse-proxy'
      },
      {
        id: 'proxy-types',
        title: 'Proxy Protocols: HTTP, HTTPS, & SOCKS',
        subtitle: 'Comparing Layer 7 and Layer 5 protocols',
        description: 'A detailed deep dive into HTTP proxy modes, HTTPS secure tunnels (CONNECT), and SOCKS4/SOCKS5 protocols.',
        content: [
          'Proxy protocols dictate how client communication is packaged, authenticated, and forwarded. Selecting the right protocol depends on the protocol layer of your application and your security requirements.',
          'HTTP Proxies operate strictly at the Application Layer. In this mode, the client sends a plain-text HTTP request to the proxy, specifying the full absolute URL (e.g., "GET http://example.com/index.html HTTP/1.1") in the request line instead of just the path. The proxy reads this, acts as an HTTP client to fetch the resource, and returns the response.',
          'HTTPS Proxies (using the CONNECT method) establish a TCP tunnel. Since HTTPS traffic is encrypted, a proxy cannot inspect or read the encrypted headers without SSL bumping (MITM). To solve this, the client issues an HTTP "CONNECT example.com:443 HTTP/1.1" request to the proxy. The proxy opens a raw TCP connection to the destination server, sends a "200 Connection Established" back to the client, and thereafter acts as a blind TCP pipe. The TLS handshake then takes place directly between the client and destination, secure from proxy eavesdropping.',
          'SOCKS (SOCKS4/SOCKS5) is a low-level protocol operating at Layer 5. Unlike HTTP proxies, SOCKS does not care about the underlying application protocol (it works for HTTP, FTP, SMTP, SSH, etc.). SOCKS5 is the modern standard, adding support for UDP forwarding, IPv6 addresses, and advanced authentication methods (GSS-API or Username/Password).'
        ],
        keyConcepts: [
          'HTTP Proxy: Client sends plaintext absolute URLs. Proxy can inspect/modify traffic.',
          'HTTP CONNECT Tunneling: Establishes a raw TCP tunnel through the proxy for secure TLS traffic.',
          'SOCKS4: Supports TCP only, no authentication, IPv4 only.',
          'SOCKS5: Supports TCP/UDP, multiple authentication mechanisms, IPv4/IPv6, and domain name resolution.'
        ]
      }
    ]
  },
  {
    id: 'security',
    title: '2. Security & TLS',
    icon: 'Shield',
    articles: [
      {
        id: 'tls-termination',
        title: 'TLS/SSL Termination Practices',
        subtitle: 'Offloading crypto operations at the edge',
        description: 'Understand SSL Offloading vs SSL Passthrough, and the security practices for establishing trusted backend connections.',
        content: [
          'TLS/SSL termination refers to the process of decrypting HTTPS requests at the reverse proxy (or load balancer) edge before forwarding the plain HTTP request to the backend servers inside a secure private network.',
          'This practice offers substantial benefits: it centralizes SSL certificate management to a few edge nodes, offloads CPU-intensive cryptographic handshakes from application servers (freeing up resources for business logic), and allows the edge to inspect, filter, or manipulate headers (such as adding custom security headers, managing sessions, or applying Web Application Firewall rules).',
          'However, TLS Termination introduces a potential security risk: traffic between the proxy and the backend application server travels in plaintext. To mitigate this, standard enterprise security practices require the backend to reside in a isolated Private Virtual Cloud (VPC) with strict network security groups, or to use "SSL Re-encryption", where the proxy decrypts the edge TLS and initiates a secondary, lightweight TLS connection to the backend (often utilizing custom internal Client Certificates or private CAs).'
        ],
        keyConcepts: [
          'SSL Termination (Offloading): Decrypt at proxy, send plaintext HTTP inside the private VPC.',
          'SSL Passthrough: Pass encrypted bytes directly to the backend servers. The proxy cannot read or edit HTTP headers, preserving end-to-end encryption.',
          'SSL Re-encryption: Decrypt at proxy for inspection/routing, then re-encrypt before sending to the backend server.',
          'Header Enrichment: Proxies terminating TLS MUST inject headers like "X-Forwarded-Proto: https" so application servers know the client connected securely.'
        ],
        diagramType: 'ssl-termination'
      },
      {
        id: 'mtls-security',
        title: 'Mutual TLS (mTLS) with Proxies',
        subtitle: 'Double-sided authentication for high-security environments',
        description: 'How to implement mutual authentication using client certificates at the proxy edge.',
        content: [
          'In standard TLS, only the server proves its identity to the client using its certificate. In Mutual TLS (mTLS), both the client and the server must present and validate each other’s certificates before establishing a secure TCP connection.',
          'mTLS is widely used in Zero Trust architectures, financial services APIs, and microservice-to-microservice (Service Mesh) communications where strict machine-to-machine identity verification is mandatory.',
          'A reverse proxy can act as the mTLS Gateway: it validates the client’s certificate against a trusted Certificate Authority (CA) bundle at the network boundary. If valid, the proxy extracts metadata from the client certificate (such as the Common Name, Organization, or Subject Alternative Names) and forwards this authenticated identity to the backend services via custom HTTP headers (e.g., "X-SSL-Client-CN: user-service").'
        ],
        keyConcepts: [
          'Dual Verification: Client verifies server certificate; Server verifies client certificate.',
          'Certificate Authority (CA): Both parties must trust a shared Root CA or configured Trust Store.',
          'Edge Validation: Decouples certificate validation overhead and complex TLS handshakes from internal application code.',
          'Identity Forwarding: Forwarding extracted client certificates fields securely to backend services.'
        ],
        diagramType: 'mtls'
      }
    ]
  },
  {
    id: 'auth',
    title: '3. Authentication Methods',
    icon: 'Key',
    articles: [
      {
        id: 'proxy-auth-protocol',
        title: 'Proxy-Authenticate & Authorization Headers',
        subtitle: 'How the standard HTTP proxy authentication protocol works',
        description: 'A deep look into HTTP 407 status codes, client headers, and credential validation sequences.',
        content: [
          'HTTP proxy servers can restrict access to authorized users by using a standardized two-step challenge-response handshake defined in RFC 7235.',
          '1. Challenge: When an unauthenticated client attempts to send a request through a restricting proxy, the proxy intercepts the request and returns an "HTTP 407 Proxy Authentication Required" response. This response includes a "Proxy-Authenticate" header specifying the supported authentication scheme (e.g., "Proxy-Authenticate: Basic realm=\"Proxy Server\"").',
          '2. Response: The client receives the 407 response, prompts the user or fetches stored credentials, formats them accordingly, and retries the request. The client includes the "Proxy-Authorization" header in the retried request (e.g., "Proxy-Authorization: Basic dXNlcjpwYXNzd29yZA==" where the string is base64 encoded user:password).',
          'The proxy server validates the Proxy-Authorization header. If correct, it strips the header to preserve privacy and forwards the request to the target server.'
        ],
        keyConcepts: [
          'HTTP 407: The specific status code indicating the proxy requires authentication.',
          'Proxy-Authenticate Header: Sent by proxy to challenge the client with a scheme (Basic, Digest, Negotiate).',
          'Proxy-Authorization Header: Sent by client containing credentials.',
          'Header Stripping: Security best practice where proxies remove Proxy-Authorization before forwarding to the destination to protect credentials.'
        ]
      },
      {
        id: 'advanced-auth-methods',
        title: 'IP Whitelisting, ACLs, and Client-IP Detection',
        subtitle: 'Securing proxies beyond username & passwords',
        description: 'Implementing Network ACLs, IP range parsing, and handling the X-Forwarded-For header correctly without spoofing vulnerability.',
        content: [
          'While passwords provide basic security, enterprise proxies use network-level constraints for stronger access control. Access Control Lists (ACLs) define rules mapping IP ranges to allowed destination domains and ports.',
          'IP Whitelisting allows instant access without requiring client application modifications or authorization headers. It is ideal for office gateways or corporate servers with static public IP blocks.',
          'However, when requests flow through multiple proxies, the client’s original IP can be lost. Proxies solve this by appending IPs to the "X-Forwarded-For" (XFF) header. The format is a comma-separated list: "client, proxy1, proxy2".',
          'WARNING: XFF spoofing is a common security flaw. Because clients can send a fake X-Forwarded-For header, reverse proxies should ONLY trust the header value if it has been validated or overwritten by a trusted boundary proxy (Rate limiting or authorization checks should rely on "X-Real-IP" or the immediate network socket IP instead of blindly trusting XFF).'
        ],
        keyConcepts: [
          'Network ACLs: Rule engines verifying source IP, target port, and protocol.',
          'X-Forwarded-For (XFF): Multi-hop IP chain tracking the connection path.',
          'X-Real-IP: Header injected by the edge proxy containing the actual socket IP of the connector.',
          'Spoofing Mitigation: Never trust client-supplied XFF headers. Strip or overwrite them at the external firewall boundary.'
        ]
      }
    ]
  },
  {
    id: 'golang',
    title: '4. Golang Implementations',
    icon: 'Code',
    articles: [
      {
        id: 'golang-client',
        title: 'Client-Side Connections in Go',
        subtitle: 'Routing outbound HTTP requests through a proxy',
        description: 'Practical Go code configuring proxy clients with custom dial contexts, proxy URLs, authentication, and custom timeouts.',
        content: [
          'In Golang, outbound HTTP requests can be routed through an HTTP or HTTPS proxy by configuring the `Transport` field of the standard library’s `http.Client`.',
          'By default, the `http.DefaultTransport` automatically reads proxy settings from standard environment variables: `HTTP_PROXY`, `HTTPS_PROXY`, and `NO_PROXY`. However, in production applications, you should explicitly instantiate custom clients to set granular timeouts, control connection pool limits, and configure credentials programmatically.',
          'Below is a production-ready implementation of a Go client that connects through an authenticated HTTP proxy, including detailed connection timeouts, keep-alive settings, and TLS verification parameters.'
        ],
        keyConcepts: [
          'http.Transport: The structural core handling low-level TCP connection pooling and proxy dials.',
          'Proxy: A function property inside transport returning the proxy URL based on the incoming request.',
          'Proxy-Authorization: Injecting credentials dynamically into request headers programmatically.',
          'Timeout Control: Explicitly wrapping Transport DialContext and HTTP Client timeouts to prevent hanging sockets.'
        ],
        codeSnippets: [
          {
            language: 'go',
            title: 'Golang Custom Proxy Client (HTTP / HTTPS Tunnel)',
            code: `package main

import (
	"context"
	"crypto/tls"
	"encoding/base64"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"time"
)

// NewProxyClient builds a standard http.Client configured to route all traffic
// through an authenticated HTTP/HTTPS proxy.
func NewProxyClient(proxyURLStr, username, password string) (*http.Client, error) {
	proxyURL, err := url.Parse(proxyURLStr)
	if err != nil {
		return nil, fmt.Errorf("invalid proxy URL: %w", err)
	}

	// Prepare basic authorization header for the proxy
	auth := fmt.Sprintf("%s:%s", username, password)
	basicAuth := "Basic " + base64.StdEncoding.EncodeToString([]byte(auth))

	transport := &http.Transport{
		// Set the Proxy resolver function
		Proxy: http.ProxyURL(proxyURL),

		// Configure low-level dialers with strict timeouts to prevent hanging resources
		DialContext: (&net.Dialer{
			Timeout:   15 * time.Second, // Timeout to establish connection
			KeepAlive: 30 * time.Second, // TCP Keep-Alive interval
		}).DialContext,

		// TLS configuration for the proxy/destination handshake
		TLSClientConfig: &tls.Config{
			MinVersion:         tls.VersionTLS12,
			InsecureSkipVerify: false, // Set to true ONLY for internal testing with self-signed certs
		},

		// TLS Handshake timeout
		TLSHandshakeTimeout: 10 * time.Second,

		// Connection pool limits
		MaxIdleConns:          100,
		MaxIdleConnsPerHost:   10,
		IdleConnTimeout:       90 * time.Second,
		ExpectContinueTimeout: 1 * time.Second,

		// Custom Header injector for Proxy Authentication
		ProxyConnectHeader: http.Header{
			"Proxy-Authorization": []string{basicAuth},
			"User-Agent":          []string{"ProxyClient-Go/1.0"},
		},
	}

	return &http.Client{
		Transport: transport,
		Timeout:   30 * time.Second, // Total HTTP request/response timeout
	}, nil
}

func main() {
	// Example usage
	proxyAddr := "http://198.51.100.42:8080"
	client, err := NewProxyClient(proxyAddr, "admin", "SecurePass123")
	if err != nil {
		panic(err)
	}

	req, err := http.NewRequest("GET", "https://api.ipify.org?format=json", nil)
	if err != nil {
		panic(err)
	}

	resp, err := client.Do(req)
	if err != nil {
		fmt.Printf("Connection error through proxy: %v\\n", err)
		return
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)
	fmt.Printf("HTTP Status: %d\\n", resp.StatusCode)
	fmt.Printf("Outgoing IP: %s\\n", string(body))
}`
          }
        ]
      },
      {
        id: 'golang-server',
        title: 'Server-Side Request Forwarding in Go',
        subtitle: 'Building a reverse proxy with httputil',
        description: 'How to create a production-ready HTTP reverse proxy using httputil.ReverseProxy, modify headers, and implement custom error handlers.',
        content: [
          'Golang provides an elegant, highly optimized reverse proxy implementation in its standard library via the `net/http/httputil` package.',
          '`httputil.ReverseProxy` handles the complex details of forwarding incoming client connections: it manages header forwarding rules (handling headers like Connection, Keep-Alive, Proxy-Connection), rewrites request paths, maps target URLs, and pipes bytes bi-directionally between client and backend.',
          'To make a reverse proxy secure and enterprise-grade, we must customize its `Director` (to sanitize headers and append original IP tracking), specify a custom `ErrorHandler` (to handle backend downtime gracefully), and utilize `ModifyResponse` (to inspect or enrich headers returning from downstream servers).'
        ],
        keyConcepts: [
          'httputil.ReverseProxy: Built-in Go struct wrapping standard request forwarding.',
          'Director: Callback function that modifies the incoming request before forwarding (crucial for adding authentication and forwarding headers).',
          'ModifyResponse: Callback executed after backend completes the request but before sending it back to the client.',
          'Error Handling: Translating low-level net.OpError and Context Cancellations into client-friendly HTTP 502/504 responses.'
        ],
        codeSnippets: [
          {
            language: 'go',
            title: 'Production Reverse Proxy with httputil',
            code: `package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
	"time"
)

// ReverseProxyServer wraps our proxy configuration
type ReverseProxyServer struct {
	targetURL *url.URL
	proxy     *httputil.ReverseProxy
}

func NewReverseProxy(targetAddr string) (*ReverseProxyServer, error) {
	target, err := url.Parse(targetAddr)
	if err != nil {
		return nil, fmt.Errorf("invalid target URL: %w", err)
	}

	// Initialize ReverseProxy
	proxy := &httputil.ReverseProxy{
		// Director modifies the request on its way from the client to the server
		Director: func(req *http.Request) {
			// Save client original IP before rewriting target
			clientIP, _, err := net.SplitHostPort(req.RemoteAddr)
			if err == nil {
				// Append client IP to X-Forwarded-For chain
				prior, ok := req.Header["X-Forwarded-For"]
				if ok && len(prior) > 0 {
					clientIP = strings.Join(prior, ", ") + ", " + clientIP
				}
				req.Header.Set("X-Forwarded-For", clientIP)
			}

			// Capture protocol (HTTP or HTTPS)
			if req.TLS != nil {
				req.Header.Set("X-Forwarded-Proto", "https")
			} else {
				req.Header.Set("X-Forwarded-Proto", "http")
			}

			// Rewrite target host details
			req.URL.Scheme = target.Scheme
			req.URL.Host = target.Host
			req.URL.Path = singleJoiningSlash(target.Path, req.URL.Path)
			if target.RawQuery != "" && req.URL.RawQuery != "" {
				req.URL.RawQuery = req.URL.RawQuery + "&" + target.RawQuery
			} else if target.RawQuery != "" {
				req.URL.RawQuery = target.RawQuery
			}

			// Ensure standard Host header is updated to match target server
			req.Host = target.Host
			
			// Security: Remove incoming Proxy-Authorization headers to prevent leak
			req.Header.Del("Proxy-Authorization")
		},

		// ModifyResponse intercepts downstream responses before they go back to the client
		ModifyResponse: func(resp *http.Response) error {
			// Add custom security headers on egress
			resp.Header.Set("Server", "Go-Secure-Reverse-Proxy/1.1")
			resp.Header.Set("X-Content-Type-Options", "nosniff")
			resp.Header.Set("X-Frame-Options", "DENY")
			
			// Check for bad statuses from downstream and log them
			if resp.StatusCode >= 500 {
				log.Printf("[WARN] Downstream returned status: %d for path: %s", resp.StatusCode, resp.Request.URL.Path)
			}
			return nil
		},

		// Custom ErrorHandler translates raw socket connection issues into clean client responses
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			log.Printf("[ERROR] Reverse proxy forwarding error: %v", err)

			// Handle context cancellations (client disconnected before request finished)
			if errors.Is(err, context.Canceled) {
				w.WriteHeader(499) // Client Closed Request
				return
			}

			// Detect network connection timeouts vs server refuels
			var netErr net.Error
			if errors.As(err, &netErr) && netErr.Timeout() {
				w.WriteHeader(http.StatusGatewayTimeout)
				w.Write([]byte("54 Gateway Timeout: Target server failed to respond in time."))
				return
			}

			// Default fallback: Target server is down or unreachable
			w.WriteHeader(http.StatusBadGateway)
			w.Write([]byte("52 Bad Gateway: Downstream server is currently offline or unreachable."))
		},

		// Custom transport for fine-tuning backend request behaviors
		Transport: &http.Transport{
			DialContext: (&net.Dialer{
				Timeout:   5 * time.Second,  // Handshake timeout to backend
				KeepAlive: 30 * time.Second, // Idle KeepAlive
			}).DialContext,
			MaxIdleConns:        50,
			MaxIdleConnsPerHost: 10,
			IdleConnTimeout:     60 * time.Second,
		},
	}

	return &ReverseProxyServer{
		targetURL: target,
		proxy:     proxy,
	}, nil
}

func (s *ReverseProxyServer) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	log.Printf("[INFO] %s -> %s %s -> Forwarding to: %s", r.RemoteAddr, r.Method, r.URL.Path, s.targetURL.Host)
	s.proxy.ServeHTTP(w, r)
}

func singleJoiningSlash(a, b string) string {
	aslash := strings.HasSuffix(a, "/")
	bslash := strings.HasPrefix(b, "/")
	switch {
	case aslash && bslash:
		return a + b[1:]
	case !aslash && !bslash:
		return a + "/" + b
	}
	return a + b
}

func main() {
	// Root server pointing to backend API server inside private subnet
	backendServer := "http://10.0.1.205:8080"
	
	proxyHandler, err := NewReverseProxy(backendServer)
	if err != nil {
		log.Fatalf("Proxy startup failed: %v", err)
	}

	server := &http.Server{
		Addr:         ":3000",
		Handler:      proxyHandler,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
	}

	log.Printf("Starting secure Go Reverse Proxy on port :3000 forwarding to: %s", backendServer)
	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Server crash: %v", err)
	}
}`
          }
        ]
      },
      {
        id: 'golang-tls-termination',
        title: 'TLS Termination in Go',
        subtitle: 'Configuring custom TLS options for server security',
        description: 'Implementing high-security TLS server profiles, supporting certificates reloading, and hardening cryptographic algorithms in Go.',
        content: [
          'When building a reverse proxy or api gateway in Go that handles TLS termination, you must configure the underlying `crypto/tls` server instance with modern, hardened cryptographic options.',
          'Relying on Go’s default TLS configuration is generally safe, but production environments require explicitly defining the Minimum TLS version (disabling outdated SSLv3, TLS 1.0, and TLS 1.1) and custom Cipher Suites to prevent security audits from flagging weak algorithms.',
          'Additionally, high-availability proxies must reload updated SSL/TLS certificates on-the-fly without restarting the binary. Below is a code example implementing a custom, hot-reloadable TLS configuration in Go.'
        ],
        keyConcepts: [
          'tls.Config: The struct controlling TLS versioning, ALPN, certificates, and ciphers.',
          'GetCertificate: Callback function executed per-handshake, allowing the server to dynamically load and rotate certificates without dropping existing connections.',
          'Modern Ciphers: Prioritizing AEAD ciphers (such as TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256) and disabling legacy CBC ciphers.',
          'HTTP/2 Support: Standard library requires enabling ALPN tokens ("h2", "http/1.1") inside the TLS config for HTTP/2 multiplexing.'
        ],
        codeSnippets: [
          {
            language: 'go',
            title: 'Hardened TLS Server with Dynamic Certificate Reloading',
            code: `package main

import (
	"crypto/tls"
	"fmt"
	"log"
	"net/http"
	"sync"
	"time"
)

// DynamicCertProvider enables safe, concurrent certificate swapping
type DynamicCertProvider struct {
	mu          sync.RWMutex
	certificate *tls.Certificate
	certFile    string
	keyFile     string
}

func NewDynamicCertProvider(certFile, keyFile string) (*DynamicCertProvider, error) {
	provider := &DynamicCertProvider{
		certFile: certFile,
		keyFile:  keyFile,
	}
	
	// Initial load
	if err := provider.Reload(); err != nil {
		return nil, fmt.Errorf("initial cert load failed: %w", err)
	}
	return provider, nil
}

func (p *DynamicCertProvider) Reload() error {
	p.mu.Lock()
	defer p.mu.Unlock()

	cert, err := tls.LoadX509KeyPair(p.certFile, p.keyFile)
	if err != nil {
		return err
	}
	p.certificate = &cert
	return nil
}

// GetCertificate conforms to tls.Config's GetCertificate callback
func (p *DynamicCertProvider) GetCertificate(info *tls.ClientHelloInfo) (*tls.Certificate, error) {
	p.mu.RLock()
	defer p.mu.RUnlock()
	return p.certificate, nil
}

func main() {
	// Initialize dynamic certificate manager
	certProvider, err := NewDynamicCertProvider("/etc/certs/live.crt", "/etc/certs/live.key")
	if err != nil {
		log.Printf("[WARN] Cert paths absent, starting with dummy configuration for demonstration: %v", err)
	}

	// Hardened TLS configuration conforming to modern security profiles (Mozilla Intermediate profile)
	tlsConfig := &tls.Config{
		// Force modern protocol versions
		MinVersion: tls.VersionTLS12,
		MaxVersion: tls.VersionTLS13,

		// Prefer server-specified ciphers (not client)
		PreferServerCipherSuites: true,

		// Specific cipher suite lists for TLS 1.2 (TLS 1.3 manages ciphers automatically)
		CipherSuites: []uint16{
			tls.TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256,
			tls.TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256,
			tls.TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384,
			tls.TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384,
			tls.TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256,
			tls.TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256,
		},

		// Enable ALPN for HTTP/1.1 and HTTP/2 negotiation
		NextProtos: []string{"h2", "http/1.1"},

		// Set GetCertificate callback for dynamic loading
		GetCertificate: func(info *tls.ClientHelloInfo) (*tls.Certificate, error) {
			if certProvider != nil {
				return certProvider.GetCertificate(info)
			}
			return nil, fmt.Errorf("certificate manager offline")
		},
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain")
		w.Write([]byte("Hello! Secure connection established successfully."))
	})

	server := &http.Server{
		Addr:         ":443",
		Handler:      mux,
		TLSConfig:    tlsConfig,
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  120 * time.Second,
	}

	// Goroutine periodically reloading certificates (e.g., every 24 hours for Certbot updates)
	go func() {
		for {
			time.Sleep(24 * time.Hour)
			if certProvider != nil {
				if err := certProvider.Reload(); err != nil {
					log.Printf("[ERROR] Dynamic certificate rotation failed: %v", err)
				} else {
					log.Println("[INFO] SSL/TLS Certificate reloaded successfully.")
				}
			}
		}
	}()

	log.Println("Starting secure production web server terminating TLS on port :443...")
	// We pass empty certificate paths to ListenAndServeTLS because we use GetCertificate in tlsConfig
	if err := server.ListenAndServeTLS("", ""); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Server failed to run: %v", err)
	}
}`
          }
        ]
      }
    ]
  },
  {
    id: 'load-balancing',
    title: '5. Load Balancing',
    icon: 'GitPullRequest',
    articles: [
      {
        id: 'lb-strategies',
        title: 'Load Balancing Strategies',
        subtitle: 'Algorithms and distribution architectures',
        description: 'Explore standard distribution methods, active/passive health checkers, and sticky session tracking details.',
        content: [
          'Load balancing is a primary capability of reverse proxies, acting as a traffic cop routing user requests across a pool of backend application servers. This prevents single server fatigue, maximizes resource utilization, and provides high availability.',
          'The core of any load balancer is its routing algorithm:',
          '1. Round Robin: Distributes requests sequentially. Good for homogeneous servers with similar capacities.',
          '2. Weighted Round Robin: Assesses server capacity weights. A server with weight 3 gets three requests for every one sent to a weight 1 server.',
          '3. Least Connections: Routes requests to the server currently handling the fewest active concurrent connections. Perfect for long-running transactional workloads (e.g., file downloads, chats).',
          '4. IP Hash: Hashes the client’s source IP address to map requests to the same target node. This guarantees "session persistence" (sticky sessions) without storing session tables in memory, ensuring stateful applications function correctly.',
          'To maintain high availability, load balancers must implement "Health Checks". Active Health Checks periodically issue test HTTP requests or TCP pings to each server; if a server fails three successive checks, it is removed from the active rotation list. Passive Health Checks monitor actual transaction failures in real-time, instantly bypassing a server if client connections begin timing out.'
        ],
        keyConcepts: [
          'Round Robin vs Least Connections: Fixed pattern vs dynamic workload assessment.',
          'Sticky Sessions: Pinning a client to a specific server using cookies or IP Hash so authentication state or locally stored files are retained.',
          'Active Health Check: Proactive background diagnostic pinging.',
          'Passive Health Check: Inline error detection during live client transactions.'
        ],
        diagramType: 'load-balancer'
      }
    ]
  },
  {
    id: 'config',
    title: '6. Configuration Guides',
    icon: 'Settings',
    articles: [
      {
        id: 'nginx-reverse-proxy',
        title: 'Nginx Configuration Guide',
        subtitle: 'Configuring Nginx as a Reverse Proxy and Load Balancer',
        description: 'Production configuration file for Nginx including caching, timeouts, security headers, and upstream load balancing pools.',
        content: [
          'Nginx is the industry standard for lightweight reverse proxying and load balancing. By configuring upstream pools, custom logging, and fine-tuning connection limits, Nginx can comfortably handle hundreds of thousands of concurrent connections.',
          'Below is a thoroughly annotated, production-grade configuration block (`nginx.conf`) implementing upstream load balancing, HTTPS enforcement, TLS 1.3 profiles, and optimized caching.'
        ],
        keyConcepts: [
          'upstream block: Defines the target backend server list and the routing algorithm.',
          'proxy_pass: Instructs Nginx to forward requests to the defined upstream pool.',
          'Client-IP preservation: Injecting Host, X-Real-IP, and X-Forwarded-For headers during proxy pass.',
          'Keep-Alive Tuning: Managing proxy_connect_timeout and proxy_read_timeout to prevent upstream server resource leaks.'
        ],
        codeSnippets: [
          {
            language: 'nginx',
            title: '/etc/nginx/nginx.conf',
            code: `# Global Nginx Settings
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024; # Total concurrent connections per worker
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Performance optimizations
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    # Upstream pool of application servers (Load Balancing)
    upstream app_servers {
        # Select strategy (Default is Round Robin; options: least_conn, ip_hash)
        least_conn; 

        server 10.0.1.10:8080 max_fails=3 fail_timeout=15s weight=3;
        server 10.0.1.11:8080 max_fails=3 fail_timeout=15s weight=2;
        server 10.0.1.12:8080 backup; # Active ONLY if others fail
    }

    # HTTP Server - Redirects all plaintext requests to HTTPS
    server {
        listen 80;
        listen [::]:80;
        server_name proxy.example.com;

        location /.well-known/acme-challenge/ {
            root /var/www/certbot;
        }

        location / {
            return 301 https://$host$request_uri;
        }
    }

    # HTTPS Server - TLS Termination & Reverse Proxy
    server {
        listen 443 ssl;
        listen [::]:443 ssl;
        server_name proxy.example.com;

        # TLS / SSL Security hardening certificates
        ssl_certificate /etc/letsencrypt/live/proxy.example.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/proxy.example.com/privkey.pem;

        # Hardened Crypto Protocols
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_prefer_server_ciphers on;
        ssl_ciphers "ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384";

        # TLS Session optimizations
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 1d;
        ssl_session_tickets off;

        # Security Headers
        add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
        add_header X-Frame-Options "DENY" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        # Main API & Application Forwarding Rule
        location / {
            # Pass requests to our upstream pool
            proxy_pass http://app_servers;

            # HTTP standard headers adjustments
            proxy_http_version 1.1;
            proxy_set_header Connection "";

            # Client Identity Header Forwarding
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto https;

            # Timeouts configuration
            proxy_connect_timeout 5s;   # Max time to connect to upstream server
            proxy_send_timeout 15s;    # Max time to send bytes to upstream
            proxy_read_timeout 15s;    # Max time to receive bytes from upstream
            
            # Caching buffer settings
            proxy_buffering on;
            proxy_buffer_size 128k;
            proxy_buffers 4 256k;
            proxy_busy_buffers_size 256k;
        }
    }
}`
          }
        ]
      },
      {
        id: 'squid-forward-proxy',
        title: 'Squid Configuration Guide',
        subtitle: 'Setting up Squid Forward Proxy with basic auth and SSL bumping',
        description: 'Configure Squid proxy server as an authenticated, secure client gateway.',
        content: [
          'Squid is the industry standard open-source forward proxy and caching daemon, widely deployed in corporate environments to audit outbound traffic, conserve bandwidth, and protect users.',
          'To restrict proxy usage, Squid is configured with helper authentication programs (like `basic_ncsa_auth`), which validate client user credentials against a locally stored password file generated with apache-utils (`htpasswd`).',
          'Below is a Squid configuration script showcasing how to secure access to the proxy using port 3128, configure access controls (ACLs), enable basic authentication, and lock down ports.'
        ],
        keyConcepts: [
          'acl (Access Control List): Defines network ranges, ports, or protocols for traffic matching.',
          'http_access: Directives granting or denying matched ACL groups access to the proxy.',
          'auth_param: Integrates Squid with external auth backends (e.g., Active Directory or NCSA htpasswd files).',
          'Safe_ports: Restricting outgoing proxy tunnels to common safe ports (80, 443) to prevent hacking abuses.'
        ],
        codeSnippets: [
          {
            language: 'squid',
            title: '/etc/squid/squid.conf',
            code: `# /etc/squid/squid.conf
# ==========================================
# Squid Forward Proxy Secure Configuration
# ==========================================

# Port mapping (Default Squid port)
http_port 3128

# Cache settings
cache_dir ufs /var/spool/squid 10000 16 256
minimum_object_size 0 KB
maximum_object_size 10 MB

# ------------------------------------------
# 1. Basic User Authentication Config
# ------------------------------------------
# Tell Squid to use the NCSA helper to validate usernames/passwords
auth_param basic program /usr/lib/squid/basic_ncsa_auth /etc/squid/passwords
auth_param basic children 5
auth_param basic realm Authorized Enterprise Proxy Service
auth_param basic credentialsttl 2 hours
auth_param basic casesensitive on

# Create ACL forcing successful user login
acl authenticated_users proxy_auth REQUIRED

# ------------------------------------------
# 2. Ports Access Control Lists (ACLs)
# ------------------------------------------
acl Safe_ports port 80          # HTTP
acl Safe_ports port 443         # HTTPS
acl Safe_ports port 22          # SSH (Strictly controlled Tunneling)
acl CONNECT method CONNECT

# Deny requests pointing to unlisted ports
http_access deny !Safe_ports

# Deny CONNECT tunnels directed to non-HTTPS ports
http_access deny CONNECT !Safe_ports

# ------------------------------------------
# 3. LAN Access & Restrictions
# ------------------------------------------
# Allow localhost access
http_access allow localhost

# Force User Authentication on any other incoming request
http_access allow authenticated_users

# Catch-all: Deny all other access to this proxy
http_access deny all

# ------------------------------------------
# 4. Privacy Adjustments (Header Stripping)
# ------------------------------------------
# Hide the client's internal IP address to ensure full anonymity
forwarded_for off

# Strip identifying software tags
request_header_access Via deny all
request_header_access X-Forwarded-For deny all
request_header_access Server deny all`
          }
        ]
      }
    ]
  },
  {
    id: 'aws-provisioning',
    title: '7. AWS EC2 Provisioning',
    icon: 'Cloud',
    articles: [
      {
        id: 'ec2-setup',
        title: 'Provisioning Proxy from Scratch in AWS EC2',
        subtitle: 'Step-by-step infrastructure launch & deployment guide',
        description: 'Complete guide to launch an AWS EC2 Ubuntu instance, configure Security Groups, and deploy a secure proxy.',
        content: [
          'Setting up a dedicated proxy server in AWS EC2 is a standard way to implement a stable corporate gateway or secure reverse proxy routing internet traffic safely into private VPC subnets.',
          'To ensure absolute security, we must establish a hardened network architecture using AWS Security Groups, allowing traffic on designated proxy ports (e.g., port 3128 for Squid or 80/443 for Nginx) strictly from authorized client IPs, while completely blocking public exposure.',
          'This guide walks you through launching the AWS infrastructure, configuring local network firewalls, installing Nginx / Squid, setting up automatic certificate generation, and establishing reliable systemd daemon checks.'
        ],
        keyConcepts: [
          'AWS VPC & Security Groups: The initial virtual firewall layer restricting ingress/egress bytes.',
          'EC2 Ubuntu Launch: Provisioning resource specs (e.g., standard t3.micro or network-optimized compute instances).',
          'Shell Provisioning: Automating Nginx/Squid configuration from absolute scratch.',
          'Let’s Encrypt Certbot: Automating TLS validation (ACME HTTP-01 challenge) on the proxy gateway.'
        ],
        codeSnippets: [
          {
            language: 'bash',
            title: 'AWS EC2 Server Provisioning & Configuration Script',
            code: `#!/bin/bash
# ==============================================================================
# AWS EC2 Ubuntu 22.04 LTS Proxy Autopilot Provisioning Script
# This shell script installs, configures, and secures Nginx for Reverse Proxy
# and TLS SSL Termination. Runs safely as UserData or SSH CLI command.
# ==============================================================================

set -e # Exit immediately on error

# Ensure script runs as root
if [ "$EUID" -ne 0 ]; then
  echo "Please run this script with sudo or as root"
  exit 1
fi

echo "=================================================="
echo "Starting AWS EC2 Proxy Provisioning Guide"
echo "=================================================="

# --------------------------------------------------
# Step 1: Update System Packages
# --------------------------------------------------
echo "[INFO] Updating system packages..."
apt-get update -y
apt-get upgrade -y

# Install essential network utilities
apt-get install -y curl wget git ufw apache2-utils software-properties-common

# --------------------------------------------------
# Step 2: Install Nginx Web Server
# --------------------------------------------------
echo "[INFO] Installing Nginx..."
apt-get install -y nginx

# Verify Nginx is active
systemctl enable nginx
systemctl start nginx

# --------------------------------------------------
# Step 3: Configure Local Host Firewall (UFW)
# --------------------------------------------------
echo "[INFO] Configuring local UFW firewall rules..."
# Set default policies to deny all incoming, allow all outgoing
ufw default deny incoming
ufw default allow outgoing

# Allow standard SSH management port (restrict with Security Groups in AWS)
ufw allow 22/tcp

# Allow standard web proxy ports
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3128/tcp # Default port if deploying Squid

# Enable firewall without interactive prompt
ufw --force enable

# --------------------------------------------------
# Step 4: Setup Let's Encrypt Certbot (TLS Termination)
# --------------------------------------------------
echo "[INFO] Installing Certbot for SSL Certificate Automation..."
apt-get install -y certbot python3-certbot-nginx

# Note: In production AWS EC2, you must configure your DNS A Record
# to point to the EC2 Elastic IP, then execute:
# certbot --nginx -d proxy.yourdomain.com --non-interactive --agree-tos -m admin@yourdomain.com

# --------------------------------------------------
# Step 5: Inject Production Nginx Configuration
# --------------------------------------------------
echo "[INFO] Overwriting Nginx configuration..."

cat << 'EOF' > /etc/nginx/sites-available/default
# Hardened Nginx Reverse Proxy Setup (AWS Deployment Template)
# Target Server is located inside internal private VPC subnet (10.0.1.205)

upstream internal_app {
    server 10.0.1.205:8080 max_fails=3 fail_timeout=10s;
    keepalive 32; # Active KeepAlive connections to backend to preserve sockets
}

server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _; # Respond to any IP or mapped domain

    # ACME Challenge folder for Certbot verification
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    # Redirect all other incoming HTTP traffic to HTTPS securely
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl default_server;
    listen [::]:443 ssl default_server;
    server_name _;

    # Standard self-signed placeholder certificates for initial launch
    # certbot will dynamically update these paths with real files
    ssl_certificate /etc/ssl/certs/ssl-cert-snakeoil.pem;
    ssl_certificate_key /etc/ssl/private/ssl-cert-snakeoil.key;

    # TLS Protocols Hardening (PCI-DSS compliant)
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers "ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305";

    # SSL session storage optimization
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;

    # Performance buffers
    proxy_buffers 8 64k;
    proxy_buffer_size 128k;

    location / {
        proxy_pass http://internal_app;
        
        # Connect parameters adjustments
        proxy_http_version 1.1;
        proxy_set_header Connection "";

        # Outbound header injection
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;

        # Keep connection timeouts short to fail fast
        proxy_connect_timeout 5s;
        proxy_read_timeout 10s;
        proxy_send_timeout 10s;
    }
}
EOF

# Ensure placeholder snakeoil certificates exist to prevent boot crash
# on initial run prior to Certbot setup
apt-get install -y ssl-cert

# --------------------------------------------------
# Step 6: Reload Nginx Server
# --------------------------------------------------
echo "[INFO] Testing Nginx configuration files..."
nginx -t

echo "[INFO] Restarting Nginx to apply changes..."
systemctl restart nginx

# --------------------------------------------------
# Step 7: Automated Certbot Renewal Systemd Check
# --------------------------------------------------
echo "[INFO] Verifying Let's Encrypt cron auto-renew timers..."
systemctl status certbot.timer | grep -E "(Active|Trigger)" || true

echo "=================================================="
echo "AUTOPILOT SUCCESS: AWS Proxy Environment Configured"
echo "Open standard AWS Security Group Ports 80 and 443"
echo "to direct traffic safely into Nginx!"
echo "=================================================="`
          }
        ],
        additionalResources: [
          { label: 'AWS EC2 Best Security Practices', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-security-groups.html' },
          { label: 'Nginx SSL Termination Official Docs', url: 'https://docs.nginx.com/nginx/admin-guide/security-controls/terminating-ssl-http/' }
        ]
      }
    ]
  }
];
