import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { auth } from '../firebase/config';
import { usePublishedPortfolio } from '../hooks/usePublishedPortfolio';
import { safeUrl, safeColor } from '../utils/escape';
import { PORTFOLIO_FONTS, fontQuery } from '../utils/fonts';
import Seo from '../seo/Seo';
import './PublicPortfolio.css';
const Constellation3D = lazy(() => import('./Constellation3D'));
const ParticleField = lazy(() => import('./ParticleField'));
const FeedbackToast = lazy(() => import('./FeedbackToast'));


// Starter text from a brand-new portfolio: never shown to visitors.
const PLACEHOLDERS = ['Your Professional Subtitle', 'A brief description about yourself.'];
const real = (v) => { const t = typeof v === 'string' ? v.trim() : ''; return t && !PLACEHOLDERS.includes(t) ? t : ''; };

const Icon = ({ d, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICONS = {
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  pin: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  github: 'M9 19c-4 1.2-4-2-6-2m12 4v-3.5a3 3 0 00-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 00-1.3-3.2 4.3 4.3 0 00-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 00-6.2 0C6.3 2.5 5.3 2.8 5.3 2.8a4.3 4.3 0 00-.1 3.2A4.6 4.6 0 003.9 9.2c0 4.7 2.8 5.7 5.5 6a3 3 0 00-.8 2.3V21',
  linkedin: 'M4 9h4v11H4zM6 4a2 2 0 110 4 2 2 0 010-4zM10 9h3.8v1.6c.6-1 1.9-1.9 3.8-1.9 3.6 0 4.4 2.3 4.4 5.4V20h-4v-5.2c0-1.3 0-2.9-1.8-2.9S14 13.3 14 14.7V20h-4z',
  arrow: 'M7 17L17 7M8 7h9v9',
};

function PublicPortfolio() {
  const { userId, versionId } = useParams();
  const { data: portfolioData, loading } = usePublishedPortfolio(userId, versionId);
  const [currentPageUrl, setCurrentPageUrl] = useState('');

  const currentUser = auth.currentUser;

  useEffect(() => {
    setCurrentPageUrl(window.location.href);
  }, [userId, versionId]);

  // After a signed-in owner returns from sharing on LinkedIn, offer a short feedback form (once).
  useEffect(() => {
    const showFeedbackToast = () => {
      if (!auth.currentUser || toast.isActive('feedback-toast')) return;
      toast(<Suspense fallback={null}><FeedbackToast userId={userId} currentUser={auth.currentUser} /></Suspense>, {
        toastId: 'feedback-toast', className: 'modal-toast-container', position: 'top-center',
        autoClose: false, closeOnClick: false, draggable: false,
      });
    };
    const onFocus = () => {
      let flagged = false;
      try { flagged = !!sessionStorage.getItem('linkedin_share_initiated'); sessionStorage.removeItem('linkedin_share_initiated'); } catch (e) { /* storage blocked */ }
      if (flagged) setTimeout(showFeedbackToast, 1000);
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [userId]);

  const formatUrl = safeUrl;

  // Paint the whole viewport in the portfolio's own colours (not just the centred column), and
  // restore the app background when leaving the page.
  const pageBg = safeColor(portfolioData?.theme?.backgroundColor, '');
  useEffect(() => {
    if (!pageBg) return undefined;
    const prev = document.body.style.backgroundColor;
    document.body.style.backgroundColor = pageBg;
    document.documentElement.style.backgroundColor = pageBg;
    return () => { document.body.style.backgroundColor = prev; document.documentElement.style.backgroundColor = ''; };
  }, [pageBg]);

  const isFutureYear = (year) => {
    if (!year || isNaN(year)) return false;
    const currentYear = new Date().getFullYear();
    return parseInt(year) > currentYear;
  };

  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!portfolioData) return <div className="loading-screen">This portfolio does not exist or has not been published yet.</div>;

  const { theme = {}, userName, userSubtitle, profilePicUrl, bio, location, links, portfolioLink, projects = { items: [] }, hardSkills = { items: [] }, softSkills = { items: [] }, interests = { items: [] }, education = {}, certifications = { items: [] }, blogPosts = { showOnPage: false, items: [] }, customSections = { showOnPage: false, items: [] } } = portfolioData;
  const layoutClass = theme.layout === 'compact' ? 'layout-compact' : 'layout-standard';
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentPageUrl)}`;

  const subtitle = real(userSubtitle);
  const about = real(bio);
  const projectItems = (projects?.items || []).filter((p) => p && (p.title || p.description));
  const certItems = (certifications?.items || []).filter((c) => c && c.name);
  const blogItems = (blogPosts?.items || []).filter((p) => p && (p.title || p.content));
  const customItems = (customSections?.items || []).filter((i) => i && (i.title || i.content));
  const list = (o) => (o?.showOnPage && (o.items || []).length ? o.items : []);
  const hard = list(hardSkills); const soft = list(softSkills); const hobbies = list(interests);
  const edu = education || {};
  const hasEdu = edu.college?.showOnPage || edu.class12?.showOnPage || edu.class10?.showOnPage;
  const showContactSection = links?.email || links?.linkedin || links?.github;
  const accent = safeColor(theme.accentColor, '#64ffda');
  const bg = safeColor(theme.backgroundColor, '#0a192f');

  const font = PORTFOLIO_FONTS[theme.font] ? theme.font : 'Poppins';
  const containerStyle = {
    backgroundColor: bg,
    color: safeColor(theme.textColor, '#ccd6f6'),
    fontFamily: `'${font}', system-ui, sans-serif`,
    '--pf-accent': accent,
    '--pf-bg': bg,
  };
  let step = 0;
  const rise = () => ({ '--d': `${Math.min(step++, 10) * 70}ms` });
  const isOwner = currentUser && currentUser.uid === userId;

  const Chips = ({ items }) => (<ul className="skills-list-public">{items.map((s) => <li key={s}>{s}</li>)}</ul>);
  const Block = ({ title, className = '', children }) => (
    <section className={`section-public rise-in ${className}`} style={rise()}><h3>{title}</h3>{children}</section>
  );

  return (
    <div className={`public-portfolio-container ${layoutClass}`} style={containerStyle}>
      <Seo title={`${userName || 'Portfolio'}${subtitle ? ' – ' + subtitle : ''}`} description={about.slice(0, 160)} path={`/p/${userId}${versionId ? '/' + versionId : ''}`} noindex={about.length < 60} />
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${fontQuery(font)}&display=swap`} precedence="default" />
      <div className="pf-glow" aria-hidden="true" />
      <header className="hero-public rise-in" style={rise()}>
        <div className="hero-main-content">
          {profilePicUrl && <img src={profilePicUrl} alt={userName ? `${userName}, profile photo` : 'Profile photo'} referrerPolicy="no-referrer" className="profile-pic-public" />}
          <div className="hero-text">
            <h1>{userName}</h1>
            {subtitle && <h2>{subtitle}</h2>}
            <div className="hero-meta">
              {location?.showOnPage && location.value && <span className="meta-pill"><Icon d={ICONS.pin} size={15} />{location.value}</span>}
              {links?.email && <a className="meta-pill" href={`mailto:${links.email}`}><Icon d={ICONS.mail} size={15} />Email me</a>}
              {links?.github && <a className="meta-pill" href={formatUrl(links.github)} target="_blank" rel="noopener noreferrer"><Icon d={ICONS.github} size={15} />GitHub</a>}
              {links?.linkedin && <a className="meta-pill" href={formatUrl(links.linkedin)} target="_blank" rel="noopener noreferrer"><Icon d={ICONS.linkedin} size={15} />LinkedIn</a>}
            </div>
            {portfolioLink?.showOnPage !== false && portfolioLink?.value && safeUrl(portfolioLink.value) && (
              <a href={safeUrl(portfolioLink.value)} target="_blank" rel="noopener noreferrer" className="portfolio-link-btn-public">View my works <Icon d={ICONS.arrow} size={16} /></a>
            )}
          </div>
        </div>
        {isOwner && (
          <div className="hero-actions">
            <a href={linkedInShareUrl} onClick={() => { try { sessionStorage.setItem('linkedin_share_initiated', 'true'); } catch (e) { /* ignore */ } }} target="_blank" rel="noopener noreferrer" className="linkedin-share-btn">
              <Icon d={ICONS.linkedin} size={16} /> Share on LinkedIn
            </a>
          </div>
        )}
      </header>

      {theme.showBackdrop && (
        <Suspense fallback={null}><ParticleField variant="page" word={(userName || 'HELLO').split(' ')[0]} colorA={accent} colorB={safeColor(theme.textColor, '#ffffff')} background={bg} /></Suspense>
      )}

      {theme.showConstellation && (
        <Suspense fallback={null}><Constellation3D data={portfolioData} /></Suspense>
      )}

      <div className="main-content-public">
        <main className="main-column-public">
          {about && <Block title="About me" className="about-section"><p className="about-text">{about}</p></Block>}
          {projects?.showOnPage && projectItems.length > 0 && (
            <Block title="Projects" className="projects-section">
              <div className="grid-container">{projectItems.map((p, i) => (
                <article key={i} className="item-card-public project-card">
                  <h4>{p.title}</h4>
                  {p.description && <p>{p.description}</p>}
                  {(p.liveUrl || p.githubUrl) && (
                    <div className="project-links-public">
                      {p.liveUrl && <a href={formatUrl(p.liveUrl)} target="_blank" rel="noopener noreferrer">Live demo <Icon d={ICONS.arrow} size={14} /></a>}
                      {p.githubUrl && <a href={formatUrl(p.githubUrl)} target="_blank" rel="noopener noreferrer">Source <Icon d={ICONS.arrow} size={14} /></a>}
                    </div>
                  )}
                </article>
              ))}</div>
            </Block>
          )}
          {certifications?.showOnPage && certItems.length > 0 && (
            <Block title="Certifications" className="certifications-section"><div className="grid-container">{certItems.map((c, i) => (<article key={i} className="item-card-public"><h4>{c.name}</h4>{c.issuer && <p>{c.issuer}</p>}</article>))}</div></Block>
          )}
          {blogPosts?.showOnPage && blogItems.length > 0 && (
            <Block title="Writing" className="blog-section-public"><div className="grid-container">{blogItems.map((p, i) => (<article key={i} className="item-card-public"><h4>{p.title}</h4><p>{p.content}</p></article>))}</div></Block>
          )}
          {customSections?.showOnPage && customItems.length > 0 && (
            <Block title={customSections.title || 'More'} className="custom-section"><div className="grid-container">{customItems.map((item, i) => (<article key={i} className="item-card-public"><h4>{item.title}</h4><p>{item.content}</p></article>))}</div></Block>
          )}
        </main>
        <aside className="sidebar-column-public">
          {showContactSection && (
            <section className="section-public card-public contact-section rise-in" style={rise()}>
              <h4>Contact</h4>
              {links?.email && <a href={`mailto:${links.email}`}><Icon d={ICONS.mail} /><span>{links.email}</span></a>}
              {links?.linkedin && <a href={formatUrl(links.linkedin)} target="_blank" rel="noopener noreferrer"><Icon d={ICONS.linkedin} /><span>LinkedIn</span></a>}
              {links?.github && <a href={formatUrl(links.github)} target="_blank" rel="noopener noreferrer"><Icon d={ICONS.github} /><span>GitHub</span></a>}
            </section>
          )}
          {hard.length > 0 && <section className="section-public card-public hardskills-section rise-in" style={rise()}><h4>Hard skills</h4><Chips items={hard} /></section>}
          {soft.length > 0 && <section className="section-public card-public softskills-section rise-in" style={rise()}><h4>Soft skills</h4><Chips items={soft} /></section>}
          {hobbies.length > 0 && <section className="section-public card-public interests-section rise-in" style={rise()}><h4>Interests</h4><Chips items={hobbies} /></section>}
          {hasEdu && (
            <section className="section-public card-public education-section rise-in" style={rise()}>
              <h4>Education</h4>
              <div className="education-grid">
                {edu.college?.showOnPage && (
                  <div className="item-card-public edu-item">
                    <strong>{edu.college.name}</strong>
                    <p>{[edu.college.course, edu.college.gradYear].filter(Boolean).join(' · ')}
                      {isFutureYear(edu.college.gradYear) && <span className="expected-year">Expected</span>}
                    </p>
                  </div>
                )}
                {edu.class12?.showOnPage && (
                  <div className="item-card-public edu-item">
                    <strong>Class XII{edu.class12.board ? ` · ${edu.class12.board}` : ''}</strong>
                    <p>{[edu.class12.school, edu.class12.passingYear].filter(Boolean).join(', ')}</p>
                    {edu.class12.percentage && <p>{edu.class12.percentage}%</p>}
                  </div>
                )}
                {edu.class10?.showOnPage && (
                  <div className="item-card-public edu-item">
                    <strong>Class X{edu.class10.board ? ` · ${edu.class10.board}` : ''}</strong>
                    <p>{[edu.class10.school, edu.class10.passingYear].filter(Boolean).join(', ')}</p>
                    {edu.class10.percentage && <p>{edu.class10.percentage}%</p>}
                  </div>
                )}
              </div>
            </section>
          )}
        </aside>
      </div>
      <footer className="pf-badge">
        <Link to="/">Built with Portfolio Forge — create yours free</Link>
      </footer>
    </div>
  );
}
export default PublicPortfolio;
