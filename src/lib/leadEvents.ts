import { findOption } from '@/data/support';

type Stage =
  | 'check_start'
  | 'check_result'
  | 'idea_selected'
  | 'idea_demo'
  | 'project_selected'
  | 'brief_open'
  | 'consultation_open'
  | 'consultation_start'
  | 'consultation_error'
  | 'booking_slot_selected'
  | 'generate_lead';
export type Entry =
  | 'office'
  | 'ai-check'
  | 'ideas'
  | 'header'
  | 'hero'
  | 'workflow'
  | 'estimate'
  | 'proposal'
  | 'case'
  | 'process'
  | 'footer'
  | 'contact'
  | 'voyage'
  | 'booking';
type TagWindow = Window & {
  gtag?: (command: 'event', name: Stage, data: Record<string, string>) => void;
};

// Only controlled labels may reach analytics. Do not include drafts or contact details.
export function leadEvent(event: Stage, entry: Entry, plan?: string) {
  if (typeof window === 'undefined') return;
  try {
    (window as TagWindow).gtag?.('event', event, {
      method: entry === 'booking' ? 'booking' : 'inquiry',
      lead_entry: entry,
      lead_topic: findOption(plan)?.id || 'general',
    });
  } catch {
    // Measurement is optional and must never affect delivery.
  }
}
