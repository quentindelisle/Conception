@echo off
rem Mise en ligne en un double-clic : enregistre les changements et les envoie sur GitHub.
rem GitHub publie la version de test (GitHub Pages) puis copie le dépôt sur La Forge (groupe N'EPS).
rem Pensez avant à augmenter « version » (activite.js) et CACHE (sw.js).
cd /d "%~dp0"
rem Les automatismes GitHub sont rangés dans « deploiement » et recopiés ici dans .github\workflows
if not exist ".github\workflows" mkdir ".github\workflows"
copy /Y "deploiement\forge.yml" ".github\workflows\forge.yml" >nul
copy /Y "deploiement\pages.yml" ".github\workflows\pages.yml" >nul
for /f "tokens=2 delims='" %%v in ('findstr /r /c:"version: '" activite.js') do set VER=%%v
git add -A
git commit -m "v%VER%"
git push
pause
