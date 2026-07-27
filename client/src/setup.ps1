Write-Host "🚀 Setting up Cipher Room Frontend Structure..." -ForegroundColor Cyan

# =========================
# Create Directories
# =========================

$folders = @(
"src/assets",

"src/components",
"src/components/common",
"src/components/layout",
"src/components/ui",

"src/pages",
"src/pages/Home",
"src/pages/Login",
"src/pages/Signup",
"src/pages/Dashboard",
"src/pages/Mission",
"src/pages/Puzzle",
"src/pages/Leaderboard",
"src/pages/Profile",

"src/routes",
"src/services",
"src/hooks",
"src/context",
"src/utils",
"src/styles"
)

foreach ($folder in $folders) {
    if (!(Test-Path $folder)) {
        New-Item -ItemType Directory -Path $folder | Out-Null
        Write-Host "✅ Created: $folder"
    }
}

# =========================
# Create Files
# =========================

$files = @(
"src/components/layout/Navbar.jsx",
"src/components/layout/Footer.jsx",

"src/components/ui/Button.jsx",

"src/routes/AppRoutes.jsx",

"src/services/api.js",

"src/styles/global.css",

"src/pages/Home/index.jsx",
"src/pages/Login/index.jsx",
"src/pages/Signup/index.jsx",
"src/pages/Dashboard/index.jsx",
"src/pages/Mission/index.jsx",
"src/pages/Puzzle/index.jsx",
"src/pages/Leaderboard/index.jsx",
"src/pages/Profile/index.jsx"
)

foreach ($file in $files) {
    if (!(Test-Path $file)) {
        New-Item -ItemType File -Path $file | Out-Null
        Write-Host "📄 Created: $file"
    }
}

Write-Host ""
Write-Host "🎉 Cipher Room Structure Created Successfully!" -ForegroundColor Green