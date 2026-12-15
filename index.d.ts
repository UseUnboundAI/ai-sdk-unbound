import type { createOpenAICompatible } from '@ai-sdk/openai-compatible';

export type UnboundChatModel = ReturnType<ReturnType<typeof createOpenAICompatible>['chatModel']>;
export interface Unbound {
  (id: string): UnboundChatModel;
  languageModel(id: string): UnboundChatModel;
  chatModel(id: string): UnboundChatModel;
}
export interface UnboundModelInfo {
  id: string;
  name: string;
  context_length: number;
  max_output_tokens: number;
  input_modalities: ('text' | 'image')[];
  tools: boolean;
  streaming: boolean;
  reasoning: boolean | null;
  pricing: { input: string; output: string; cached_input: string | null };
}
export declare function createUnbound(options?: { apiKey?: string; fetch?: typeof fetch }): Unbound;
export declare const unbound: Unbound;
export declare const bundledModels: UnboundModelInfo[];
export declare function listModels(): Promise<UnboundModelInfo[]>;
