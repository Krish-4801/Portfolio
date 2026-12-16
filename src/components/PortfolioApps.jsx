import React, { useState } from "react";
import StudyDiagram from "./StudyDiagram.jsx";

export { default as TerminalApp } from "./StationTerminal.jsx";

function projectSource(project) {
  return {
    href: project.link || `https://github.com/search?q=${encodeURIComponent(`user:Krish-4801 ${project.title}`)}&type=repositories`,
    label: project.linkLabel || (project.link ? "Open repository" : "Search my GitHub")
  };
}

export function AboutApp({ openApp }) {
  const [showProfile, setShowProfile] = useState(false);
  if (showProfile) return (
    <div className="app-profile app-research">
      <button className="app-back" onClick={() => setShowProfile(false)}>← Welcome</button>
      <p>Mechanical Engineering undergraduate at MNNIT Allahabad, working across AI, computational design and software.</p>
      <div className="app-research-entry">
        <h3>Field Kit</h3>
        <div className="app-tags">
          {["Python", "C/C++", "JavaScript", "PyTorch", "TensorFlow", "scikit-learn", "MATLAB", "SQL", "React", "Node.js", "MongoDB"].map(skill => <span key={skill}>{skill}</span>)}
        </div>
      </div>
      <div className="app-research-entry">
        <h3>Hall of Wins</h3>
        <p>1st place, Hack36, MNNIT Allahabad.</p>
        <p>1st place, Machine Learning Hackathon, Techkriti, IIT Kanpur.</p>
        <p>2nd place, AI for Finance Hackathon, Techkriti, IIT Kanpur.</p>
        <p>Runner-up, Turing's Playground AI/ML Hackathon, MNNIT.</p>
        <p>1st place, Data Vision, Avishkar '24.</p>
      </div>
      <div className="app-research-entry">
        <h3>Station Crew</h3>
        <p>Founder, AI/ML Club, Mechanical Engineering Department.</p>
        <p>Coordinator, Arts Committee, Kalagni events.</p>
      </div>
      <a className="app-text-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer">View resume ↗</a>
    </div>
  );
  return (
    <div className="app-about">
      <div className="app-kicker"><span className="app-kicker-dot" /> PERSONAL FILE / 001</div>
      <h1 className="app-name">Krish <em>Das</em><span className="app-name-period">.</span></h1>
      <p className="app-role">HELLO VISITOR</p>
      <p className="app-intro">I'm just some Mechanical Engineer who fell in love with Computers.</p>
      <div className="app-about-actions">
        <button className="app-primary" onClick={() => openApp("projects")}>View projects <span aria-hidden="true">↗</span></button>
        <button className="app-secondary" onClick={() => openApp("contact")}>Get in touch</button>
        <button className="app-secondary" onClick={() => setShowProfile(true)}>Profile</button>
      </div>
      <div className="app-about-meta"><span>MNNIT ALLAHABAD</span><a className="app-text-link" href="/resume.pdf" target="_blank" rel="noopener noreferrer">Resume ↗</a></div>
    </div>
  );
}

export function ProjectsApp({ projects = [] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const filtered = projects.filter(project =>
    [project.title, project.category, ...(project.tags || [])].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );
  if (selected) return (
    <div className="app-project-detail">
      <button className="app-back" onClick={() => setSelected(null)}>← Project archive</button>
      <StudyDiagram slug={selected.slug} label={`${selected.title} schematic`} />
      <div className="app-kicker">{selected.category}</div>
      <h2 className="app-heading">{selected.title}</h2>
      <p>{selected.detail || selected.description}</p>
      {selected.outcome && <p>{selected.outcome}</p>}
      <div className="app-tags">{(selected.tags || []).map(tag => <span key={tag}>{tag}</span>)}</div>
      <a className="app-primary" href={projectSource(selected).href}
        target="_blank" rel="noopener noreferrer">{projectSource(selected).label} ↗</a>
    </div>
  );
  return (
    <div className="app-projects">
      <div className="app-kicker">WORK INDEX / {String(projects.length).padStart(2, "0")} RECORDS</div>
      <h2 className="app-heading">Project archive</h2>
      <p><a className="app-text-link" href="https://github.com/Krish-4801" target="_blank" rel="noopener noreferrer">My GitHub profile ↗</a></p>
      <input className="app-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects or tools…" aria-label="Search projects" />
      <div className="app-project-grid">
        {filtered.map(project => (
          <div className="app-project-record" key={project.slug}>
            <button className="app-project-card" onClick={() => setSelected(project)}>
              <StudyDiagram slug={project.slug} label={`${project.title} schematic`} />
              <span className="app-card-category">{project.category}</span>
              <span className="app-card-title">{project.title} <span aria-hidden="true">↗</span></span>
              <span className="app-card-description">{project.description}</span>
            </button>
            <a className="app-project-source app-text-link" href={projectSource(project).href} target="_blank" rel="noopener noreferrer"
              aria-label={`${projectSource(project).label}: ${project.title}`}>{projectSource(project).label} ↗</a>
          </div>
        ))}
      </div>
      {!filtered.length && <p className="app-empty">No matching projects. Try another search.</p>}
    </div>
  );
}

export function ResearchApp({ openApp }) {
  return (
    <div className="app-research">
      <div className="app-kicker">RESEARCH LOG / 002</div>
      <h2 className="app-heading">Research notes</h2>
      <p>Current interests span physics-informed learning and computational design.</p>
      <div className="app-research-entry">
        <StudyDiagram slug="battery-fhm-pinn" label="Battery modeling schematic" />
        <div className="app-kicker">01 / BATTERY MODELING</div>
        <h3>Coupled electrochemical–thermal PINNs</h3>
        <p>Exploring a full homogenized battery model with physics-informed neural networks, including governing equations and initial and boundary conditions.</p>
        <a className="app-text-link" href="https://github.com/Krish-4801/Coupled-Electrochemical-Thermal-PINN.git" target="_blank" rel="noopener noreferrer">Read the repository ↗</a>
      </div>
    </div>
  );
}

export function ContactApp() {
  return (
    <div className="app-contact">
      <div className="app-kicker">CONNECTION / 004</div>
      <h2 className="app-heading">Get in touch</h2>
      <p>For collaborations, research and engineering opportunities, reach out here.</p>
      <a className="app-contact-link" href="mailto:krish29das@gmail.com">
        <span><strong>Mail Me?</strong><small>krish29das@gmail.com</small></span><span aria-hidden="true">↗</span>
      </a>
      <a className="app-contact-link" href="https://www.linkedin.com/in/krish-das-mnnit/" target="_blank" rel="noopener noreferrer">
        <span><strong>Coorporate Slop</strong><small>linkedin.com/in/krish-das-mnnit</small></span><span aria-hidden="true">↗</span>
      </a>
      <a className="app-contact-link" href="https://github.com/Krish-4801" target="_blank" rel="noopener noreferrer">
        <span><strong>Code Slop</strong><small>github.com/Krish-4801</small></span><span aria-hidden="true">↗</span>
      </a>
      <a className="app-contact-link" href="https://www.instagram.com/weeb_ginger/" target="_blank" rel="noopener noreferrer">
        <span><strong>Gander Over My Art</strong><small>@weeb_ginger</small></span><span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

