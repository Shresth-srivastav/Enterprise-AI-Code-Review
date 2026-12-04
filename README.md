# Enterprise AI Code Review Platform

**An AI-assisted code review platform that helps developers identify potential code issues, understand findings, and improve code quality.**

## Overview

Enterprise AI Code Review is a web-based platform combining AI-assisted code review and static code analysis in a unified workspace.

The platform supports project management, code review submission, review findings, summaries, and suggested code corrections.

## Features

- **AI-Assisted Code Review:** Uses Google's Gemini API to analyze submitted source code.
- **Static Code Analysis:** Detects potential code issues in Python and JavaScript.
- **Hybrid Code Review:** Combines static analysis findings with AI-assisted analysis.
- **Project Management:** Organizes code reviews by project.
- **Review Lifecycle Management:** Tracks review status, including pending, running, completed, and failed.
- **Authentication:** Provides user registration, login, and protected API access.
- **Background Processing:** Processes pending AI and hybrid reviews through a Django management command.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | Simple JWT |
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| AI Integration | Google Gemini API |
| Database | SQLite by default |

## Project Structure

```text
enterprise-ai-code-review/
├── config/                  # Django configuration
├── core/
│   ├── analyzers/            # Python and JavaScript analyzers
│   ├── engines/              # Analysis and AI review engines
│   ├── management/           # Background review worker commands
│   ├── models/               # Database models
│   ├── repositories/         # Data access layer
│   ├── serializers/          # API serializers
│   ├── services/             # Business logic
│   ├── tests/                # Backend tests
│   ├── urls/                 # API routes
│   └── views/                # API views
├── frontend/                 # React + Vite application
├── .env.example              # Environment configuration template
├── .gitignore
├── manage.py
└── requirements.txt
```

## Getting Started

### Prerequisites

- Python 3.11 or compatible version
- Node.js and npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Shresth-srivastav/Enterprise-AI-Code-Review.git
cd Enterprise-AI-Code-Review
```

### 2. Set up the backend

Create and activate a virtual environment:

**Windows PowerShell**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure your own values:

```env
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost

GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash

DB_ENGINE=sqlite
DB_NAME=db.sqlite3
```

Never commit your actual `.env` file or API credentials.

### 4. Run database migrations

```powershell
python manage.py migrate
```

### 5. Start the backend server

```powershell
python manage.py runserver
```

The development backend will be available at:

`http://127.0.0.1:8000/`

### 6. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite will display the local frontend URL in the terminal.

### 7. Start the background review worker

For AI and hybrid review processing, open another backend terminal, activate the virtual environment, and run:

```powershell
python manage.py run_review_worker
```

## Running Tests

Run the backend test suite:

```powershell
python manage.py test core.tests -v 2
```

Check the Django configuration:

```powershell
python manage.py check
```

Build the frontend for production:

```powershell
cd frontend
npm run build
```

## Security Notes

- Keep API keys and credentials in environment variables.
- Never commit `.env` files.
- Use a strong, unique Django secret key.
- Disable Django debug mode in production.
- Configure production hosts and CORS settings appropriately.
- Use HTTPS for production deployments.

## Project Status

The backend test suite and frontend production build have been verified in the development environment.

Production deployment and further improvements are planned.

## Author

**Shresth Srivastav**

- GitHub: [Shresth-srivastav](https://github.com/Shresth-srivastav)
- LinkedIn: [Shresth Srivastav](https://www.linkedin.com/in/shresthsrivastav/)

---

*Enterprise AI Code Review Platform — improving code quality through AI-assisted analysis and static code review.*