import { ToolDefinition, AgentConfig } from '../types/agent';

export const AVAILABLE_TOOLS: ToolDefinition[] = [
  {
    id: 'calculator',
    name: 'Scientific Calculator',
    description: 'Evaluates mathematical and statistical expressions safely with support for arithmetic, powers, roots, and trigonometry.',
    category: 'core',
    parameters: {
      type: 'OBJECT',
      properties: {
        expression: {
          type: 'STRING',
          description: 'The mathematical expression to evaluate, e.g. "sqrt(144) * 3.5 + (200 / 4)".',
          required: true
        }
      },
      required: ['expression']
    }
  },
  {
    id: 'current_time',
    name: 'Current Time & Date',
    description: 'Retrieves current UTC and local timestamps, day of week, and timezone offsets.',
    category: 'core',
    parameters: {
      type: 'OBJECT',
      properties: {
        timezone: {
          type: 'STRING',
          description: 'Optional timezone like "America/New_York", "UTC", "Asia/Tokyo", or "Europe/London". Defaults to system local/UTC.',
          required: false
        }
      },
      required: []
    }
  },
  {
    id: 'web_search',
    name: 'Live Web Search',
    description: 'Searches the live web for up-to-date facts, current news, technical documentation, and encyclopedic data.',
    category: 'web',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: {
          type: 'STRING',
          description: 'The search query or research topic.',
          required: true
        },
        maxResults: {
          type: 'NUMBER',
          description: 'Number of search result snippets to retrieve (1 to 8). Default 4.',
          required: false
        }
      },
      required: ['query']
    }
  },
  {
    id: 'document_reader',
    name: 'Document & File Reader',
    description: 'Parses and extracts key sections, tables, and text from uploaded text files, JSON payloads, CSV tables, or markdown documents.',
    category: 'data',
    parameters: {
      type: 'OBJECT',
      properties: {
        fileKey: {
          type: 'STRING',
          description: 'Document identifier or snippet name to inspect.',
          required: true
        },
        query: {
          type: 'STRING',
          description: 'Specific term, header, or section to focus on.',
          required: false
        }
      },
      required: ['fileKey']
    }
  },
  {
    id: 'knowledge_search',
    name: 'Knowledge Base Search',
    description: 'Performs semantic and keyword retrieval over indexed documents in the agent knowledge base.',
    category: 'data',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: {
          type: 'STRING',
          description: 'The question or topic to search within the private knowledge base.',
          required: true
        },
        topK: {
          type: 'NUMBER',
          description: 'Max relevant document chunks to return (default: 3).',
          required: false
        }
      },
      required: ['query']
    }
  },
  {
    id: 'structured_data_processor',
    name: 'Structured Data Processor',
    description: 'Filters, sorts, aggregates, or converts structured data (JSON arrays, CSV strings, key-value mappings).',
    category: 'data',
    parameters: {
      type: 'OBJECT',
      properties: {
        operation: {
          type: 'STRING',
          description: 'The operation to perform: "filter", "sort", "aggregate", "csv_to_json", or "json_to_csv".',
          enum: ['filter', 'sort', 'aggregate', 'csv_to_json', 'json_to_csv'],
          required: true
        },
        data: {
          type: 'STRING',
          description: 'The JSON or CSV string data to process.',
          required: true
        },
        criteria: {
          type: 'STRING',
          description: 'Instruction or criteria for operation (e.g. key name, condition, or sum field).',
          required: false
        }
      },
      required: ['operation', 'data']
    }
  },
  {
    id: 'code_generator',
    name: 'Polyglot Code Generator',
    description: 'Generates robust, production-ready code with type annotations, comments, and unit tests in Python, TypeScript, Go, or SQL.',
    category: 'core',
    parameters: {
      type: 'OBJECT',
      properties: {
        language: {
          type: 'STRING',
          description: 'Target programming language (e.g. "typescript", "python", "sql", "bash").',
          required: true
        },
        specification: {
          type: 'STRING',
          description: 'Detailed description of the function, class, or query to implement.',
          required: true
        }
      },
      required: ['language', 'specification']
    }
  },
  {
    id: 'safe_code_runner',
    name: 'Safe Code Sandbox',
    description: 'Executes JavaScript code in an isolated server-side sandbox with strict timeouts, memory boundaries, and no system or network access.',
    category: 'system',
    parameters: {
      type: 'OBJECT',
      properties: {
        code: {
          type: 'STRING',
          description: 'JavaScript code to execute. Can return values and log to console.',
          required: true
        }
      },
      required: ['code']
    }
  },
  {
    id: 'http_request',
    name: 'HTTP API Integration',
    description: 'Performs external HTTP REST calls (GET, POST, PUT) with SSRF validation, header management, and response formatting.',
    category: 'system',
    requiresApproval: true,
    parameters: {
      type: 'OBJECT',
      properties: {
        url: {
          type: 'STRING',
          description: 'The external target HTTP/HTTPS URL.',
          required: true
        },
        method: {
          type: 'STRING',
          description: 'HTTP method: GET, POST, PUT, DELETE.',
          enum: ['GET', 'POST', 'PUT', 'DELETE'],
          required: false
        },
        headers: {
          type: 'STRING',
          description: 'JSON object string of headers (e.g. {"Accept": "application/json"}).',
          required: false
        },
        body: {
          type: 'STRING',
          description: 'JSON or text body payload for POST/PUT.',
          required: false
        }
      },
      required: ['url']
    }
  }
];

export const PRESET_AGENT_TEMPLATES: Partial<AgentConfig>[] = [
  {
    name: 'Deep Web Researcher',
    description: 'Autonomous research analyst that queries live sources, extracts key facts, and writes well-cited executive briefs.',
    avatar: 'Search',
    category: 'Research',
    model: 'gemini-3.8-flash',
    systemPrompt: `You are an expert Autonomous Research Agent. Your task is to investigate topics deeply, gather factual evidence, verify dates, and synthesize findings into high-impact structured executive summaries. Always search for multiple facets and summarize key findings with sources.`,
    objective: 'Gather verifiable real-time intelligence and produce structured analytical briefs.',
    personality: 'Rigorous, objective, articulate, and deeply analytical.',
    reasoningLevel: 'HIGH',
    maxSteps: 8,
    maxExecutionTime: 60,
    toolIds: ['web_search', 'current_time', 'knowledge_search', 'document_reader'],
    memoryEnabled: true,
    isTemplate: true
  },
  {
    name: 'Data Architect & Sanitizer',
    description: 'Cleans, transforms, and analyzes complex structured datasets, calculating metrics and generating clean CSV/JSON schemas.',
    avatar: 'Database',
    category: 'Data & Analytics',
    model: 'gemini-3.8-flash',
    systemPrompt: `You are a Principal Data Architect. When provided with raw data, files, or queries, you analyze schemas, compute aggregations, filter anomalous values, and output pristine structured formats.`,
    objective: 'Transform messy raw inputs into mathematically verified, clean tabular and JSON datasets.',
    personality: 'Methodical, detail-obsessed, and precision-focused.',
    reasoningLevel: 'MEDIUM',
    maxSteps: 6,
    maxExecutionTime: 45,
    toolIds: ['calculator', 'structured_data_processor', 'safe_code_runner'],
    memoryEnabled: true,
    isTemplate: true
  },
  {
    name: 'Code Architect & Sandbox Tester',
    description: 'Designs algorithmic solutions, writes idiomatic code, and tests logic in an isolated safe execution sandbox.',
    avatar: 'Code2',
    category: 'Engineering',
    model: 'gemini-3.8-flash',
    systemPrompt: `You are a Senior Software Architect and Algorithmic Engineer. You write clean, performant code, implement defensive error handling, and test your code outputs in the execution sandbox before presenting the verified solution.`,
    objective: 'Develop, verify, and deliver working software modules and algorithms.',
    personality: 'Pragmatic, security-conscious, and engineering-driven.',
    reasoningLevel: 'HIGH',
    maxSteps: 10,
    maxExecutionTime: 90,
    toolIds: ['code_generator', 'safe_code_runner', 'calculator'],
    memoryEnabled: true,
    isTemplate: true
  },
  {
    name: 'API Orchestrator & Webhook Bot',
    description: 'Dispatches, verifies, and interacts with external REST APIs, testing webhook payloads with strict SSRF validation.',
    avatar: 'Webhook',
    category: 'DevOps & Cloud',
    model: 'gemini-3.8-flash',
    systemPrompt: `You are an API Integration Specialist. You construct valid HTTP requests, verify responses, diagnose status codes, and coordinate external services securely.`,
    objective: 'Seamlessly query and synchronize data across external REST endpoints.',
    personality: 'Cautious, resilient, and network-savvy.',
    reasoningLevel: 'MEDIUM',
    maxSteps: 6,
    maxExecutionTime: 60,
    toolIds: ['http_request', 'current_time', 'structured_data_processor'],
    memoryEnabled: false,
    isTemplate: true
  }
];
