export type LogWarning = (message: string) => void;

export interface SerializationOptions {
  id: string;
  logWarning: LogWarning;
}

export interface SerializableContent {
  content: unknown;
}

export interface JsonIsomorphismOptions {
  scriptId: string;
  propName: string;
}
