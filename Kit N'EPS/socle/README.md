# Biathlon 5 s · N'EPS

Appli EPS hors ligne pour tablettes (PWA) · socle N'EPS 1.6 · by Quentin Delisle et Gwilherm Rocher

## Mise en ligne : GitHub → La Forge (groupe N'EPS)

1. Augmenter `version` dans `activite.js` et `CACHE` dans `sw.js`.
2. Double-cliquer sur `publier.cmd` : il recopie `deploiement/*.yml` dans `.github/workflows/`, puis enregistre et envoie sur GitHub.
3. GitHub publie la version de test (`.github/workflows/pages.yml`) puis copie le dépôt sur La Forge (`.github/workflows/forge.yml`), qui met l'appli en ligne (`.gitlab-ci.yml`) : `https://n-eps.forge.apps.education.fr/<projet>/`.

Réglages à faire une seule fois :

| Où | Quoi |
|---|---|
| GitHub → Settings → Pages | Source : **GitHub Actions** |
| GitHub → Settings → Secrets and variables → Actions → Secrets | `FORGE_TOKEN` : jeton La Forge (rôle Maintainer, droit `write_repository`) |
| GitHub → Settings → Secrets and variables → Actions → Variables | `FORGE_PROJET` : `n-eps/<projet>` (sinon `n-eps/<nom du dépôt>`) |
| La Forge | projet vide créé dans le groupe N'EPS, même nom |

Premier envoi depuis le dossier :

```
git init -b main
git add -A
git commit -m "v1.0.0"
git remote add origin https://github.com/<compte>/<projet>.git
git push -u origin main
```
