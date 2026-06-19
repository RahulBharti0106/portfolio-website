// src/components/Skills.jsx
// Masonry-style category boxes driven by admin panel data
// Each skill's "category" field groups it into a box
// Skills with no category fall into "Other"

import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { getSkillIcon } from '../utils/skillIcons';
import { SkillsSkeleton } from './Skeletons';
import './Skills.css';

// Category display config: order, grid span, icon name, label override
// The "box" concept maps 1-to-1 to a unique category string from admin
const CATEGORY_CONFIG = {
  'Frontend': { colSpan: 7, accent: '#7bd0ff', icon: 'layers' },
  'Backend': { colSpan: 5, accent: '#7bd0ff', icon: 'database' },
  'Cloud': { colSpan: 4, accent: '#7bd0ff', icon: 'cloud' },
  'AI': { colSpan: 8, accent: '#7bd0ff', icon: 'psychology' },
  'AI/ML': { colSpan: 8, accent: '#7bd0ff', icon: 'psychology' },
  'DevOps': { colSpan: 8, accent: '#7bd0ff', icon: 'construction' },
  'Tools': { colSpan: 8, accent: '#7bd0ff', icon: 'construction' },
  'Languages': { colSpan: 6, accent: '#7bd0ff', icon: 'code' },
  'Database': { colSpan: 6, accent: '#7bd0ff', icon: 'database' },
  'Styling': { colSpan: 6, accent: '#7bd0ff', icon: 'palette' },
  'Mobile': { colSpan: 6, accent: '#7bd0ff', icon: 'phone_iphone' },
  'Testing': { colSpan: 6, accent: '#7bd0ff', icon: 'bug_report' },
  'API': { colSpan: 6, accent: '#7bd0ff', icon: 'api' },
  'Other': { colSpan: 6, accent: '#7bd0ff', icon: 'category' },
};

// Material icon mapping for the box header
function CategoryIcon({ name }) {
  return (
    <span className="material-symbols-outlined skills-cat-icon" aria-hidden="true">
      {name}
    </span>
  );
}

function SkillChip({ skill }) {
  const iconData = getSkillIcon(skill.icon);
  const IconComponent = iconData.icon;
  return (
    <div className="skills-chip">
      <span className="skills-chip-icon" style={{ color: iconData.color }}>
        <IconComponent size={14} />
      </span>
      <span className="skills-chip-label">{skill.name}</span>
    </div>
  );
}

function CategoryBox({ categoryName, skills }) {
  const cfg = CATEGORY_CONFIG[categoryName] || CATEGORY_CONFIG['Other'];
  return (
    <div
      className="skills-box"
      style={{ '--col-span': cfg.colSpan }}
    >
      {/* ambient glow blob */}
      <div className="skills-box-glow" />

      {/* header */}
      <div className="skills-box-header">
        <CategoryIcon name={cfg.icon} />
        <h3 className="skills-box-title">{categoryName}</h3>
      </div>

      {/* chips */}
      <div className="skills-chips-wrap">
        {skills.map((skill) => (
          <SkillChip key={skill.id} skill={skill} />
        ))}
      </div>
    </div>
  );
}

// "View Insights" box — always rendered last in the grid
// Placeholder for the upcoming skills-per-project chart/tree feature
function ViewInsightsBox() {
  return (
    <div className="skills-box skills-box--insights" style={{ '--col-span': 4 }}>
      <div className="skills-box-glow skills-box-glow--insights" />

      {/* header */}
      <div className="skills-box-header">
        <CategoryIcon name="insights" />
        <h3 className="skills-box-title">View Insights</h3>
      </div>

      {/* body */}
      <div className="insights-body">
        <p className="insights-desc">
          A visual breakdown of which skills power each project — charts, dependency trees, and upcoming work, all in one place.
        </p>
        <span className="insights-badge">
          <span className="insights-badge-dot" />
          Coming soon
        </span>
      </div>

      {/* footer arrow */}
      <div className="insights-footer">
        <span className="insights-link insights-link--disabled">
          Full breakdown
          <span className="material-symbols-outlined insights-arrow">arrow_forward</span>
        </span>
      </div>
    </div>
  );
}

function Skills() {
  const [skillsByCategory, setSkillsByCategory] = useState({});
  const [categoryOrder, setCategoryOrder] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const data = await api.getSkills();
        const skills = data || [];

        // Group by first category (admin stores comma-separated, e.g. "Backend, DevOps")
        // We use the first value only for grouping into a box
        const grouped = {};
        skills.forEach((skill) => {
          const rawCat = (skill.category || 'Other').split(',')[0].trim() || 'Other';
          if (!grouped[rawCat]) grouped[rawCat] = [];
          grouped[rawCat].push(skill);
        });

        // Sort categories: known ones in CATEGORY_CONFIG order first, then alphabetically
        const knownOrder = Object.keys(CATEGORY_CONFIG);
        const sorted = Object.keys(grouped).sort((a, b) => {
          const ai = knownOrder.indexOf(a);
          const bi = knownOrder.indexOf(b);
          if (ai !== -1 && bi !== -1) return ai - bi;
          if (ai !== -1) return -1;
          if (bi !== -1) return 1;
          return a.localeCompare(b);
        });

        setSkillsByCategory(grouped);
        setCategoryOrder(sorted);
      } catch (err) {
        console.error('Skills fetch error:', err);
        setError('Failed to load skills.');
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  if (loading) return <SkillsSkeleton />;
  if (error) return (
    <section id="skills" className="skills-section">
      <div className="skills-inner">
        <h2 className="section-title">My <span>Skills</span></h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
          Failed to load skills. Please refresh.
        </p>
      </div>
    </section>
  );
  if (categoryOrder.length === 0) return null;

  return (
    <section id="skills" className="skills-section">
      <div className="skills-inner">
        <h2 className="section-title">My <span>Skills</span></h2>
        <div className="skills-masonry">
          {categoryOrder.map((cat) => (
            <CategoryBox
              key={cat}
              categoryName={cat}
              skills={skillsByCategory[cat]}
            />
          ))}
          <ViewInsightsBox />
        </div>
      </div>
    </section>
  );
}

export default Skills;