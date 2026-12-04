# CodeGuard — Enterprise AI Code Review Platform

CodeGuard is an AI-powered code review platform designed to help developers identify potential code issues, improve code quality, and understand suggested corrections through AI-assisted reviews and static analysis.

## Features

- **AI-Powered Code Review:** Analyze source code using Google's Gemini API.
- **Static Code Analysis:** Identify potential issues in Python and JavaScript code.
- **Hybrid Code Review:** Combine static analysis and AI-assisted findings.
- **Project Management:** Create and manage code review projects.
- **Review History:** Track previous code reviews and their results.
- **Finding Details:** View detected issues, severity information, summaries, and suggested corrections.
- **Authentication:** User registration, login, and protected application routes.
- **Web Interface:** React-based frontend for interacting with the platform.

## Technology Stack

### Backend
- Python
- Django
- Django REST Framework
- Google Gemini API
- SQLite for local development
- PostgreSQL planned for production deployment

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide React

## Project Structure

```text
enterprise-AI-code-review/
│
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── ...
│
├── core/
│   ├── analyzers/
│   ├── engines/
│   ├── management/
│   ├── models/
│   ├── permissions/
│   ├── repositories/
│   ├── serializers/
│   ├── services/
│   ├── tests/
│   └── views/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .env.example
├── .gitignore
├── manage.py
├── requirements.txt
└── README.md
```

## Prerequisites

Install the following tools before setting up the project:

- Python
- Node.js and npm
- Git
- Google Gemini API key for AI-powered reviews

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd enterprise-AI-code-review
```

### 2. Backend Setup

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a local `.env` file using `.env.example` as a reference.

Configure the required settings:

```env
DJANGO_SECRET_KEY=your-local-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost

DB_ENGINE=sqlite
DB_NAME=db.sqlite3

GEMINI_API_KEY=your-gemini-api-key
```

Use your own local values. Never commit the actual `.env` file or API credentials to GitHub.

### 4. Database Migration

Run:

```bash
python manage.py migrate
```

### 5. Start the Backend Server

```bash
python manage.py runserver
```

The Django development server will be available at:

```text
http://127.0.0.1:8000/
```

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will generally be available at:

```text
http://localhost:5173/
```

## Running Tests

Run the Django test suite from the project root:

```bash
python manage.py test
```

## AI Code Review Workflow

1. Register or log in to CodeGuard.
2. Create a code review project.
3. Submit source code for review.
4. Select the appropriate review type.
5. Allow the review engine to process the submitted code.
6. Review the detected findings and their severity.
7. Examine the review summary and suggested corrections.

## Security Guidelines

- Never upload `.env` files.
- Never expose Gemini API keys in frontend code.
- Never commit Django secret keys, database credentials, or authentication tokens.
- Keep production credentials in secure environment variables.
- Use `DEBUG=False` in production.
- Configure allowed hosts and CORS appropriately before deployment.

## Deployment

The project is being prepared for deployment using free-tier-compatible hosting services.

Production deployment will require:

- Frontend hosting
- Django backend hosting
- Production database configuration
- Secure environment variables
- HTTPS and domain configuration

## Project Status

CodeGuard is under active development. Features, integrations, testing, and deployment configuration are being developed and verified.

## License

No open-source license has been selected yet. All rights are reserved unless a license is added to this repository.
