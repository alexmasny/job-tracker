# Job Tracker

A powerful and intuitive job application tracking system built with Next.js and Google Sheets. Keep all your job applications organized in one place, visualize your progress, and never lose track of a follow-up again.

## Features

-   **Google Sheets Integration**: All data is stored in your own Google Sheet, giving you full control and easy export/import capabilities.
-   **Status Tracking**: Visual pipeline for your applications (Waiting, Interviewing, Offer, No Hire, etc.).
-   **Activity Logging**: Track every interaction, from initial application to final offer.
-   **Clean UI**: A modern, responsive interface to manage your job search efficiently.
-   **Automated Migration**: Scripts to easily import existing data from CSV files.

## Prerequisites

Before you begin, ensure you have the following installed:
-   [Node.js](https://nodejs.org/) (v18 or later)
-   npm, yarn, pnpm, or bun

You will also need a Google Cloud Platform account to set up the Sheets API.

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/job-tracker.git
    cd job-tracker
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```

## Configuration

This project requires a Google Service Account to interact with your Google Sheets. Follow these steps carefully:

### 1. Google Cloud Setup
1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a new project (e.g., "Job Tracker").
3.  Enable the **Google Sheets API** for your project.
4.  Go to **IAM & Admin** > **Service Accounts** and create a new service account.
5.  Create a new JSON key for this service account and download it. **Keep this file secure.**

### 2. Google Sheet Setup
1.  Create a new Google Sheet.
2.  Share the sheet with the `client_email` found in your downloaded JSON key file (give "Editor" access).
3.  Copy the Sheet ID from the URL (it's the long string between `/d/` and `/edit`).

### 3. Environment Variables
1.  Copy the example environment file:
    ```bash
    cp .env.example .env
    ```
2.  Open `.env` and fill in the values using your downloaded JSON key and Sheet ID:

    ```env
    GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account-email@project.iam.gserviceaccount.com
    GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
    GOOGLE_SHEET_ID=your_sheet_id
    ```

    > **Note:** Ensure `GOOGLE_PRIVATE_KEY` handles newlines correctly. If you're pasting it directly, it should be a single line with `\n` characters, or properly quoted.

## Usage

### Development Server
Start the application in development mode:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view your job tracker.

### Migration (Optional)
If you have existing data in a CSV file, you can use the migration script. Place your CSV file as `import.csv` in the root directory and run:

```bash
npm run migrate
```

**Note:** Ensure your CSV headers match the expected format in `src/scripts/migrate.ts`.

## Deployment

This app is optimized for deployment on [Vercel](https://vercel.com).
1.  Push your code to a Git repository.
2.  Import the project into Vercel.
3.  Add the environment variables (`GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`) in the Vercel project settings.
4.  Deploy!

## License

[MIT](LICENSE)
