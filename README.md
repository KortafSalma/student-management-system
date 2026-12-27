# Studia — Student Management System

Application statique de gestion académique, construite avec HTML5, CSS3 et JavaScript ES6+.

## Fonctionnalités

- Authentification locale avec deux comptes démo
- Tableau de bord avec indicateurs et cinq visualisations
- Gestion CRUD des étudiants, enseignants, classes, matières et notes
- Recherche locale dans chaque liste
- Persistance via `localStorage`
- Validation des données, URLs HTTP/HTTPS et protections contre les suppressions liées
- Interface responsive, navigation clavier et réduction des animations
- Direction visuelle éditoriale brutaliste, inspirée des systèmes académiques
- Design system persistant dans `design-system/studia/MASTER.md`

## Exécution

```bash
python -m http.server 8000
```

Ouvrir `http://localhost:8000/index.html` ou `http://localhost:8000/login.html`.

## Comptes démo

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@app.com | admin123 |
| Utilisateur | user@app.com | user123 |

## Structure

```text
index.html       Tableau de bord et gestion
login.html       Authentification
css/style.css    Design responsive
js/auth.js       Authentification et session
js/app.js        Stockage, CRUD, navigation et visualisations
design-system/   Références de la direction visuelle Studia
```

## Données

Les données sont stockées dans les clés `students`, `teachers`, `classes`, `subjects` et `grades`. Le bouton **Réinitialiser les données** restaure les exemples initiaux après confirmation.
