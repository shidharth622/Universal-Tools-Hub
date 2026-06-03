import type { Tool } from '../data/tools';

export type AiCapability =
  | 'text'
  | 'structured'
  | 'image_generation'
  | 'image_edit'
  | 'image_to_image'
  | 'face_swap'
  | 'background_remove'
  | 'background_change'
  | 'object_remove'
  | 'upscale'
  | 'enhance'
  | 'video_generation'
  | 'image_to_video'
  | 'video_edit'
  | 'document_analysis'
  | 'assistant';

export type ToolAiConfig = {
  toolId: string;
  slug: string;
  category: string;
  aiEnabled: boolean;
  aiCapability: AiCapability;
  backendRoute: string;
  modelEnv: string;
  freeLimitDaily: number;
  premiumLimitDaily: number;
  adminLimitDaily: number;
  dailyLimitGroup?: string;
  requiresBilling: boolean;
  requiresFileUpload: boolean;
  fallbackMode: 'template' | 'prompt_only' | 'video_prompt_only' | 'disabled';
  logUsage: boolean;
  maxInputLength: number;
  maxFiles: number;
  estimatedCostLevel: 'low' | 'medium' | 'high';
  disclaimerRequired?: boolean;
  disclaimer?: string;
};

export const priorityGeminiCategoryIds = new Set([
  'ai',
  'ai-image-studio',
  'ai-video-studio',
  'image-generation-tools',
  'video-generation-editing-tools',
  'marketing-tools',
  'resume-career-tools',
]);

const categoryDefaults: Record<string, Omit<ToolAiConfig, 'toolId' | 'slug' | 'category'>> = {
  ai: {
    aiEnabled: true,
    aiCapability: 'text',
    backendRoute: '/api/ai/text',
    modelEnv: 'GEMINI_TEXT_MODEL',
    freeLimitDaily: 5,
    premiumLimitDaily: 100,
    adminLimitDaily: -1,
    requiresBilling: false,
    requiresFileUpload: false,
    fallbackMode: 'template',
    logUsage: true,
    maxInputLength: 6000,
    maxFiles: 0,
    estimatedCostLevel: 'low',
  },
  'ai-image-studio': {
    aiEnabled: true,
    aiCapability: 'image_generation',
    backendRoute: '/api/ai/image/generate',
    modelEnv: 'GEMINI_IMAGE_MODEL',
    freeLimitDaily: 5,
    premiumLimitDaily: 100,
    adminLimitDaily: -1,
    dailyLimitGroup: 'ai-image-studio',
    requiresBilling: true,
    requiresFileUpload: false,
    fallbackMode: 'prompt_only',
    logUsage: true,
    maxInputLength: 7000,
    maxFiles: 2,
    estimatedCostLevel: 'high',
    disclaimerRequired: true,
    disclaimer: 'Real image generation requires backend Gemini image model access. If media generation is unavailable, a prompt-only fallback is shown.',
  },
  'ai-video-studio': {
    aiEnabled: true,
    aiCapability: 'video_generation',
    backendRoute: '/api/ai/video/generate',
    modelEnv: 'GEMINI_VIDEO_MODEL',
    freeLimitDaily: 2,
    premiumLimitDaily: 20,
    adminLimitDaily: -1,
    dailyLimitGroup: 'ai-video-studio',
    requiresBilling: true,
    requiresFileUpload: true,
    fallbackMode: 'video_prompt_only',
    logUsage: true,
    maxInputLength: 7000,
    maxFiles: 3,
    estimatedCostLevel: 'high',
    disclaimerRequired: true,
    disclaimer: 'Real video generation requires backend Gemini/Veo model access. If media generation is unavailable, a professional prompt-only fallback is shown.',
  },
  'image-generation-tools': {
    aiEnabled: true,
    aiCapability: 'image_generation',
    backendRoute: '/api/ai/image-generate',
    modelEnv: 'GEMINI_IMAGE_MODEL',
    freeLimitDaily: 1,
    premiumLimitDaily: 30,
    adminLimitDaily: -1,
    requiresBilling: true,
    requiresFileUpload: false,
    fallbackMode: 'prompt_only',
    logUsage: true,
    maxInputLength: 5000,
    maxFiles: 1,
    estimatedCostLevel: 'medium',
  },
  'video-generation-editing-tools': {
    aiEnabled: true,
    aiCapability: 'video_generation',
    backendRoute: '/api/ai/video-generate',
    modelEnv: 'GEMINI_VIDEO_MODEL',
    freeLimitDaily: 0,
    premiumLimitDaily: 5,
    adminLimitDaily: -1,
    requiresBilling: true,
    requiresFileUpload: false,
    fallbackMode: 'video_prompt_only',
    logUsage: true,
    maxInputLength: 5000,
    maxFiles: 1,
    estimatedCostLevel: 'high',
  },
  'marketing-tools': {
    aiEnabled: true,
    aiCapability: 'text',
    backendRoute: '/api/ai/text',
    modelEnv: 'GEMINI_TEXT_MODEL',
    freeLimitDaily: 5,
    premiumLimitDaily: 100,
    adminLimitDaily: -1,
    requiresBilling: false,
    requiresFileUpload: false,
    fallbackMode: 'template',
    logUsage: true,
    maxInputLength: 6000,
    maxFiles: 0,
    estimatedCostLevel: 'low',
  },
  'resume-career-tools': {
    aiEnabled: true,
    aiCapability: 'text',
    backendRoute: '/api/ai/text',
    modelEnv: 'GEMINI_TEXT_MODEL',
    freeLimitDaily: 5,
    premiumLimitDaily: 100,
    adminLimitDaily: -1,
    requiresBilling: false,
    requiresFileUpload: false,
    fallbackMode: 'template',
    logUsage: true,
    maxInputLength: 7000,
    maxFiles: 0,
    estimatedCostLevel: 'low',
  },
};

export function getToolAiConfig(tool: Tool | null | undefined): ToolAiConfig | null {
  if (!tool) return null;
  const category = tool.categorySlug || tool.category;
  const defaults = categoryDefaults[category];
  if (!defaults) return null;
  return {
    ...defaults,
    toolId: tool.id,
    slug: tool.slug || tool.id,
    category,
  };
}

export function isPriorityGeminiTool(tool: Tool | null | undefined) {
  return Boolean(getToolAiConfig(tool)?.aiEnabled);
}
