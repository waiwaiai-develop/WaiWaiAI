'use client';

import { checkDraft } from '@/lib/checkDraft';

import { useEffect, useState } from 'react';
import { ArrowUpRight, Waves } from 'lucide-react';
import { businessName, findProject } from '@/data/proposals';
import { findShowcase } from '@/data/showcase';
import { findBusinessCase } from '@/data/businessCases';
import { findIdea } from '@/data/ideas';
import { findOption, pathName } from '@/data/support';
import { serviceNames } from '@/data/quoteFactors';
import Inquiry from './voyage/Inquiry';
import type { RequestDraft } from './voyage/Workflow';
import s from './contact.module.css';

export default function ContactSection() {
  const [draft, setDraft] = useState<RequestDraft>();
  const [serviceTitle, setServiceTitle] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const option = findOption(params.get('plan'));
    const service = params.get('service');
    if (option) {
      setDraft({ topic: pathName(option.path), message: (option.id === 'ai-check' && checkDraft()) || option.message, plan: option.id });
    } else if (service && Object.hasOwn(serviceNames, service)) {
      const name = serviceNames[service as keyof typeof serviceNames];
      setServiceTitle(service === 'consulting' ? 'AI導入の相談' : name);
      setDraft({
        topic: businessName,
        message:
          service === 'consulting'
            ? 'AIを導入すると、どの作業がどれくらい短くなりますか？ 費用と効果を比較して、何から始めるか相談したいです。'
            : name + 'について、内容と費用を相談したいです。',
      });
    }
  }, []);
  const project = findProject(draft?.plan) ?? findShowcase(draft?.plan) ?? findBusinessCase(draft?.plan) ?? findIdea(draft?.plan);
  return (
    <section id="contact" className={s.contact}>
      <div id="contact-form" className={s.inner}>
        <div className={s.intro}>
          <p className={s.label}>
            <Waves size={24} /> Contact
          </p>
          <h1>{project ? project.title : serviceTitle || 'お問い合わせ'}</h1>
          <p>
            {project
              ? project.ask + 'を、分かる範囲でお聞かせください。'
              : '作りたいサービスや、時間のかかる作業を一つお聞かせください。'}
          </p>
          <p>
            代表の久保田が、進め方や費用についてメールでお答えします。仕様書や企画書は不要です。
          </p>
          <a href={draft?.plan ? '/booking?plan=' + draft.plan : '/booking'}>
            オンラインで相談する <ArrowUpRight size={18} />
          </a>
          <small>初回無料　／　Google Meet・60分枠</small>
        </div>
        <Inquiry active standalone draft={draft} />
      </div>
    </section>
  );
}
