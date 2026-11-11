'use client';
import { t } from '@/i18n';
import React from 'react';

const SECTIONS = [
  {
    title: t("Velvet Cake AI Makes Every Conversation Feel Personal"),
    paragraphs: [
      t("Whether you want a light chat after work or a longer heart-to-heart, every character has its own personality, tone and backstory, and follows the flow of your conversation."),
      t("Characters keep the recent conversation in mind, so replies build on what you said instead of starting from zero each time."),
    ],
  },
  {
    title: t("A Companion for Every Moment"),
    paragraphs: [
      t("No two moods are the same, and neither are our characters. Choose from more than 30 ready-made adult characters, or create your own."),
      t("Looking for romance? Our AI Girlfriend characters are attentive, playful and responsive, and can send you photos and voice messages."),
      t("Prefer a masculine presence? Our AI Boyfriend characters offer confidence, support, humor, or a bit of edge."),
    ],
  },
  {
    title: t("You Set the Tone in Chat, Voice and Images"),
    paragraphs: [
      t("This is more than chat bubbles. Your companion can answer in text, read messages aloud and send AI-generated images."),
      t("It starts with chat. Replies follow your tone and the story you are building together."),
      t("Feeling visual? With image generation you can see your companion the way you imagine them. Video is planned for later."),
    ],
  },
  {
    title: t("All Features Free - No Subscription Required"),
    paragraphs: [
      t("Everything on Velvet Cake AI is free to use: there is no subscription and no paywall."),
      t("Messaging, image generation and voice messages are available to every adult user."),
      t("We do not sell your data. Chats are stored so your history works and are processed by our AI provider; see the Privacy Policy."),
    ],
  },
];

const ContentSection = () => (
  <section className="py-16 bg-[#0d0d0f]">
    <div className="max-w-4xl mx-auto px-4">
      <div className="space-y-12">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">{section.title}</h2>
            {section.paragraphs.map((p, i) => (
              <p key={i} className="text-white/60 leading-relaxed mb-4 last:mb-0">{p}</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ContentSection;
