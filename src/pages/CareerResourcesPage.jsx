import { useState } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import { CAREER_RESOURCES_DATA } from '../utils/constants';

export default function CareerResourcesPage() {
  const categories = ['All', ...CAREER_RESOURCES_DATA.map((r) => r.category)];
  const [selected, setSelected] = useState('All');

  const items = selected === 'All'
    ? CAREER_RESOURCES_DATA
    : CAREER_RESOURCES_DATA.filter((r) => r.category === selected);

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div className="container">
        <div className="mb-lg">
          <h1 className="heading-page">Career Resources</h1>
          <p className="section-subtitle">
            Actionable guides for resumes, technical &amp; behavioral interviews, aptitude tests, and career growth.
          </p>
        </div>

        <div className="tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab-btn ${selected === cat ? 'active' : ''}`}
              onClick={() => setSelected(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-2">
          {items.map((item) => (
            <article key={item.id} className="card">
              <div className="flex items-center justify-between gap-sm mb-sm">
                <span className="badge badge-blue">{item.category}</span>
                <BookOpen size={18} color="var(--color-primary)" />
              </div>
              <h2 className="heading-card mb-sm">{item.title}</h2>
              <p className="text-sm text-secondary mb-md">{item.summary}</p>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {item.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-sm text-sm">
                    <CheckCircle2 size={16} color="var(--color-teal)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
