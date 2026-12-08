/**
 * Cartomancer Fantasy Map Maker - Choose Your Realm
 * ----------------------------------------------------------------------------
 * Gallery of starting realms: illustrated preview cards, warm palette chips and
 * storybook copy. Presentation only — applying a template still goes through the
 * same `onApplyTemplate(key)` contract in App.tsx.
 */

import React from 'react';
import { TEMPLATES, TEMPLATE_GALLERY_ORDER } from '../data/templates';
import { X, Compass, Sparkles, ArrowRight, ScrollText } from 'lucide-react';
import { TemplatePreview } from './TemplatePreview';
import { useEscapeKey } from '../hooks/useEscapeKey';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTemplate: (templateKey: string) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onApplyTemplate,
}) => {
  useEscapeKey(onClose, isOpen);

  if (!isOpen) return null;

  const galleryKeys = TEMPLATE_GALLERY_ORDER.filter((key) => Boolean(TEMPLATES[key]));

  return (
    <div id="templates-modal-backdrop" className="cm-overlay select-none">
      <div
        id="templates-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="templates-modal-title"
        className="cm-modal modal-shell max-w-6xl"
      >
        {/* Header */}
        <div className="cm-modal-header">
          <div className="flex items-center gap-3 min-w-0">
            <div className="cm-modal-medallion">
              <Compass className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0">
              <h2 id="templates-modal-title" className="cm-modal-title truncate">
                Choose Your Realm
              </h2>
              <p className="cm-modal-subtitle">
                Every great campaign begins with a single unrolled map — pick a starting
                landscape, or let a fresh sheet wait for your first coastline.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cm-modal-close shrink-0"
            aria-label="Close template gallery"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Gallery */}
        <div className="cm-modal-body">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {galleryKeys.map((key, index) => {
              const template = TEMPLATES[key];
              const { presentation } = template;
              const isBlank = presentation.scene === 'blank';

              return (
                <button
                  key={key}
                  type="button"
                  id={`template-card-${key}`}
                  onClick={() => {
                    onApplyTemplate(key);
                    onClose();
                  }}
                  style={{ animationDelay: `${index * 45}ms` }}
                  className={`cm-template-card group animate-in relative flex flex-col overflow-hidden rounded-[14px] text-left cursor-pointer transition-all duration-200 border bg-[color-mix(in_srgb,var(--surface-2)_72%,var(--surface-1))] hover:-translate-y-0.5 focus-visible:-translate-y-0.5 ${
                    isBlank
                      ? 'border-dashed border-[var(--border-strong)] hover:border-[var(--brass)]'
                      : 'border-[var(--border-subtle)] hover:border-[var(--brass)]'
                  } hover:shadow-[var(--shadow-lift)]`}
                >
                  {/* Badge ribbon */}
                  {presentation.badge && (
                    <span className="cm-template-badge absolute z-10 top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[9.5px] font-bold tracking-[0.06em] uppercase bg-[linear-gradient(180deg,var(--brass-btn-from),var(--brass-btn-to))] text-[var(--text-on-accent)] shadow-[0_2px_6px_rgba(0,0,0,0.35)] border border-[var(--brass-deep)]">
                      {presentation.badge}
                    </span>
                  )}

                  {/* Miniature scene */}
                  <div className="p-2 pb-0">
                    <TemplatePreview kind={presentation.scene} />
                  </div>

                  {/* Copy */}
                  <div className="flex flex-1 flex-col gap-1.5 px-3.5 pt-3 pb-3.5">
                    <span className="cm-eyebrow text-[var(--brass-text)] opacity-90">
                      {presentation.kicker}
                    </span>
                    <h3 className="font-display text-[17px] leading-tight font-semibold text-[var(--text-strong)] group-hover:text-[var(--brass-text)] transition-colors">
                      {presentation.name}
                    </h3>
                    <p className="text-[11.5px] leading-[1.45] text-[var(--text-muted)]">
                      {presentation.description}
                    </p>

                    {/* Palette chips */}
                    <div className="mt-auto pt-2 flex items-center gap-1.5" aria-label="Starter palette">
                      {presentation.palette.map((chip) => (
                        <span
                          key={chip.label}
                          title={chip.label}
                          className="w-4 h-4 rounded-full border border-[rgba(0,0,0,0.28)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_1px_2px_rgba(0,0,0,0.25)]"
                          style={{ backgroundColor: chip.color }}
                        />
                      ))}
                      <span className="ml-auto flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-faint)]">
                        <ScrollText className="w-3 h-3" />
                        {presentation.tags.slice(0, 2).join(' · ')}
                      </span>
                    </div>

                    {/* CTA */}
                    <div className="mt-2.5 flex items-center justify-between rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-inset)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--brass-text)] group-hover:border-[rgba(217,167,87,0.4)] transition-colors">
                      <span>{presentation.action}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="cm-modal-footer">
          <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--brass-text)] shrink-0" />
            <span>
              Templates set a starting canvas — nothing is locked in. Every stroke stays
              yours to redraw.
            </span>
          </div>
          <button type="button" onClick={onClose} className="cm-btn cm-btn-quiet shrink-0">
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};
