export type OmnichannelPlatform = 'web' | 'telegram' | 'whatsapp' | 'youtube' | 'tiktok';

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user' | 'system';
  content: string;
  timestamp: string;
  sourceChannel: OmnichannelPlatform;
  metadata?: {
    suggestedCourseSlug?: string;
    actionLink?: string;
    requiresHumanHandoff?: boolean;
  };
}

export interface SocialHandoffEvent {
  platform: OmnichannelPlatform;
  externalUserId: string;
  intent: 'admissions_inquiry' | 'curriculum_lookup' | 'certificate_verification' | 'technical_support';
  payloadData: Record<string, unknown>;
}

export interface RAGContextPayload {
  lessonId: string;
  currentCodeSnippet?: string;
  activeTopic: string;
  studentQuestion: string;
}