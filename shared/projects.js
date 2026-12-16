const projectRecords = [
  {
    slug: "aicad",
    title: "AICAD",
    category: "Computational design",
    link: "https://github.com/Krish-4801/AICAD",
    description: "A text-to-CAD pipeline that turns natural language into editable 3D models.",
    tags: ["build123d", "OpenCascade", "LLMs"],
    detail: "AICAD connects a language model to a Python CAD workflow. It generates build123d code, checks geometry with OpenCascade, and provides error feedback to improve the generated model. A Three.js viewer presents the resulting geometry.",
    outcome: "The pipeline supports engineering file outputs including STEP and STL."
  },
  {
    slug: "battery-fhm-pinn",
    title: "Battery FHM + PINN",
    category: "Battery research",
    link: "https://github.com/Krish-4801/Coupled-Electrochemical-Thermal-PINN.git",
    description: "Coupled electrochemical and thermal battery modeling with physics-informed networks.",
    tags: ["PyTorch", "MATLAB", "PINNs"],
    detail: "This research explores a coupled electrochemical and thermal full homogenized model for lithium-ion batteries. Physics-informed neural networks are used to represent governing equations and their initial and boundary conditions.",
    outcome: "The work combines numerical modeling with physics-informed learning to investigate battery behavior."
  },
  {
    slug: "finsum",
    title: "FinSum",
    category: "Financial AI",
    link: "https://github.com/Neurality10/IITKAI4FINACE",
    description: "A retrieval-augmented assistant for exploring financial news and company data.",
    tags: ["RAG", "Streamlit", "Python"],
    detail: "FinSum brings financial news and market data into a question-answering interface. It retrieves relevant context for an LLM to summarize and answer questions.",
    outcome: "The project was developed for an IIT Kanpur Techkriti competition."
  },
  {
    slug: "stockquest",
    title: "StockQuest",
    category: "Software",
    link: "https://github.com/Devpaglu/StockQuest",
    linkLabel: "Team repository",
    description: "A full-stack trading simulator for practicing portfolio decisions.",
    tags: ["Next.js", "Prisma", "PostgreSQL"],
    detail: "StockQuest is a web-based trading simulator with user accounts, portfolio tracking, and simulated trading workflows.",
    outcome: "The application uses a Next.js interface with Prisma and PostgreSQL for persistence."
  },
  {
    slug: "tb-x-ray-classifier",
    title: "TB X-ray Classifier",
    category: "Computer vision",
    link: "https://github.com/Krish-4801/TB-Detection",
    description: "A computer vision project exploring tuberculosis detection from chest X-rays.",
    tags: ["DenseNet121", "Python", "Deep learning"],
    detail: "This project uses a DenseNet121-based image classifier and contrast enhancement to explore tuberculosis detection in chest X-rays.",
    outcome: "The work was presented in a machine learning competition."
  },
  {
    slug: "narad",
    title: "NARAD",
    category: "Civic technology",
    link: "https://github.com/Manik178/NARAD",
    description: "A voice-first AI platform for rural governance and citizen complaints.",
    tags: ["Voice AI", "FastAPI", "Streamlit"],
    detail: "NARAD brings a conversational interface, complaint classification and governance analytics together. Its dashboard helps visualize issues raised by citizens.",
    outcome: "The platform explores more accessible ways to connect citizens with local government services."
  },
  {
    slug: "finance-dashboard",
    title: "Finance Dashboard",
    category: "Financial software",
    link: "https://github.com/Krish-4801/Finance-Dashboard",
    description: "A dashboard for exploring financial information.",
    tags: ["Finance", "Dashboard"],
    detail: "Finance Dashboard presents financial information through a dashboard interface.",
    outcome: "The repository contains the project implementation."
  },
  {
    slug: "searchy",
    title: "Searchy AI",
    category: "AI search",
    link: "https://github.com/Searchy-AI/Searchy-AI",
    description: "An AI search project for finding information through natural-language queries.",
    tags: ["AI search", "Retrieval"],
    detail: "Searchy AI explores natural-language search and information retrieval.",
    outcome: "The team repository contains the project implementation."
  },
  {
    slug: "obliviate",
    title: "Obliviate",
    category: "LLM research",
    link: "https://github.com/Kanishkuu/Obliviate",
    description: "An LLM unlearning and governance project using lightweight adapters.",
    tags: ["PyTorch", "LoRA", "React", "MongoDB"],
    detail: "Obliviate explores parameter-efficient LLM unlearning for data removal. It uses adapter-based updates and includes an API and a hallucination auditor.",
    outcome: "The project connects model updates with governance and grounding checks."
  },
  {
    slug: "am-i-audible",
    title: "Am I Audible",
    category: "Audio technology",
    link: "https://github.com/vanshika-0305/Am-I-Audible",
    description: "An audio-focused software project.",
    tags: ["Audio"],
    detail: "Am I Audible explores an audio-focused application. Visit the repository for the implementation and project details.",
    outcome: "The team repository contains the project implementation."
  },
  {
    slug: "ann-from-scratch",
    title: "ANN from Scratch",
    category: "Machine learning",
    link: "https://github.com/Krish-4801/ANN-from-scratch",
    description: "An artificial neural network implemented from scratch.",
    tags: ["Neural networks", "Machine learning"],
    detail: "This project explores the implementation of an artificial neural network from its underlying computations.",
    outcome: "The repository contains the implementation and experiments."
  }
];

// Use a shared label for project repository links.
export const projects = projectRecords.map(project => ({
  ...project,
  linkLabel: project.linkLabel || "Open repository"
}));
