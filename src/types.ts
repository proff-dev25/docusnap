export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD' | 'ALL';

export interface RouteParam {
  name: string;
  in: 'path' | 'query' | 'body' | 'header';
  type?: string;
  required?: boolean;
  description?: string;
}

export interface BodySchemaField {
  name: string;
  type: string;
  required?: boolean;
}

export interface ApiRoute {
  method: HttpMethod;
  path: string;
  group: string;
  summary?: string;
  description?: string;
  handlerName?: string;
  sourceFile: string;
  sourceLine?: number;
  params: RouteParam[];
  middleware: string[];
  /** Detected stack: express | nest | next | laravel | fastapi | django | other */
  framework?: string;
  /** Inferred auth requirement */
  auth?: string;
  /** Request body fields from Zod/Joi/FormRequest hints */
  bodySchema?: BodySchemaField[];
}

/** Frontend page that appears to call a backend path. */
export interface ApiCallLink {
  fromPage: string;
  toPath: string;
  method?: string;
  sourceFile: string;
  sourceLine?: number;
}

export interface PackageScan {
  name: string;
  root: string;
  routes: number;
  pages: number;
}

export interface PrismaModel {
  name: string;
  fields: Array<{ name: string; type: string; isId?: boolean; isOptional?: boolean }>;
  sourceFile: string;
}

/** UI page / client route (Next.js pages, App Router pages, React Router). */
export interface FrontendPage {
  path: string;
  group: string;
  framework: 'next-app' | 'next-pages' | 'react-router' | 'other';
  title?: string;
  sourceFile: string;
  sourceLine?: number;
  params: RouteParam[];
}

export interface FrontendComponent {
  name: string;
  exportNames: string[];
  sourceFile: string;
  kind: 'component' | 'view';
}

export interface ScanResult {
  root: string;
  routes: ApiRoute[];
  pages: FrontendPage[];
  components: FrontendComponent[];
  models: PrismaModel[];
  /** page → API call edges inferred from fetch/axios */
  callGraph: ApiCallLink[];
  /** Monorepo packages discovered under apps/ packages/ */
  packages: PackageScan[];
  scannedFiles: string[];
  warnings: string[];
  generatedAt: string;
}

export interface DocuSnapSettings {
  includeGlobs: string[];
  excludeGlobs: string[];
  output: string;
  title: string;
  baseUrl: string;
  groupBy: 'path' | 'file';
  includePrisma: boolean;
  prismaSchema: string;
  /** When true, also scan apps/* and packages/* as a monorepo */
  monorepo: boolean;
}
