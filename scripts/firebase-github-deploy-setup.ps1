# Generate a Firebase CI token and show setup steps for GitHub Actions

Write-Host "Checking Firebase CLI..."

try {
    Get-Command firebase -ErrorAction Stop | Out-Null
} catch {
    Write-Host "Firebase CLI not found. Installing globally via npm..."
    npm install -g firebase-tools
}

if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    Write-Error "Firebase CLI installation failed. Please install firebase-tools manually."
    exit 1
}

Write-Host "Firebase CLI found. Generating CI token..."

$token = firebase login:ci | Out-String
Write-Host "\nCopy this token and add it to your GitHub repository secrets as FIREBASE_TOKEN:\n"
Write-Host $token
Write-Host "\nThen push to GitHub. The workflow at .github/workflows/firebase-hosting-deploy.yml will deploy your site automatically on push to main/master."
